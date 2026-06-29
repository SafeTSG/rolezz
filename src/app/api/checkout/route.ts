import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { z } from "zod";
import { stripe } from "@/lib/stripe";
import { calcPlatformFeeCents } from "@/lib/fees";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { emitTicketsForOrder } from "@/lib/orders";
import { sendOrderConfirmation } from "@/lib/email";
import { isValidCPF, formatCPF } from "@/lib/format";

const BodySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(2, "Informe seu nome completo."),
  cpf: z.string().refine(isValidCPF, "CPF inválido."),
  email: z.string().email(),
  method: z.enum(["pix", "card"]).default("pix"),
  items: z
    .array(
      z.object({
        ticketTypeId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

type TicketTypeRow = {
  id: string;
  name: string;
  price_cents: number;
  quantity_total: number;
  quantity_sold: number;
  max_per_order: number;
  status: string;
  sales_start_at: string | null;
  sales_end_at: string | null;
};

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
  const { slug, name, cpf, email, items, method } = parsed.data;

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select(
      "id, slug, title, organizer_id, ticket_types(id, name, price_cents, quantity_total, quantity_sold, max_per_order, status, sales_start_at, sales_end_at)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  const types: TicketTypeRow[] = event.ticket_types ?? [];
  const now = Date.now();
  let subtotal = 0;
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  // valida cada item no servidor (estoque, janela de vendas, limite por pedido)
  for (const item of items) {
    const t = types.find((x) => x.id === item.ticketTypeId);
    if (!t) {
      return NextResponse.json({ error: "Lote inválido." }, { status: 400 });
    }
    const remaining = t.quantity_total - t.quantity_sold;
    const closed = t.sales_end_at ? new Date(t.sales_end_at).getTime() < now : false;
    const notOpen = t.sales_start_at
      ? new Date(t.sales_start_at).getTime() > now
      : false;

    if (t.status !== "active" || closed || notOpen) {
      return NextResponse.json(
        { error: `Vendas encerradas para "${t.name}".` },
        { status: 400 },
      );
    }
    if (item.quantity > t.max_per_order) {
      return NextResponse.json(
        { error: `Máximo de ${t.max_per_order} por pedido em "${t.name}".` },
        { status: 400 },
      );
    }
    if (item.quantity > remaining) {
      return NextResponse.json(
        { error: `Estoque insuficiente para "${t.name}".` },
        { status: 400 },
      );
    }

    subtotal += t.price_cents * item.quantity;
    if (t.price_cents > 0) {
      lineItems.push({
        quantity: item.quantity,
        price_data: {
          currency: "brl",
          unit_amount: t.price_cents,
          product_data: { name: `${event.title} — ${t.name}` },
        },
      });
    }
  }

  const feeCents = calcPlatformFeeCents(subtotal, method);
  const totalCents = subtotal + feeCents;

  // usuário logado (opcional) → vincula o pedido
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // cria o pedido pendente
  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({
      event_id: event.id,
      customer_id: user?.id ?? null,
      buyer_email: email,
      buyer_name: name,
      buyer_cpf: formatCPF(cpf),
      status: "pending",
      subtotal_cents: subtotal,
      service_fee_cents: feeCents,
      total_cents: totalCents,
      application_fee_cents: feeCents,
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    return NextResponse.json({ error: "Falha ao criar pedido." }, { status: 500 });
  }

  await admin.from("order_items").insert(
    items.map((i) => {
      const t = types.find((x) => x.id === i.ticketTypeId)!;
      return {
        order_id: order.id,
        ticket_type_id: i.ticketTypeId,
        quantity: i.quantity,
        unit_price_cents: t.price_cents,
      };
    }),
  );

  // Reserva o estoque do pedido (anti-oversell atômico). Como o Pix é assíncrono,
  // o ingresso fica seguro durante a janela de pagamento e é devolvido à fila se
  // a sessão expirar/falhar (webhook → release_reservation).
  const { error: reserveErr } = await admin.rpc("reserve_order", {
    p_order: order.id,
  });
  if (reserveErr) {
    await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return NextResponse.json(
      {
        error:
          "Os últimos ingressos acabaram de sair. Tente novamente em instantes.",
      },
      { status: 409 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // Evento gratuito → confirma direto, sem passar pela Stripe
  if (totalCents === 0) {
    await admin.rpc("confirm_order_paid", {
      p_order: order.id,
      p_session: null,
      p_intent: null,
    });
    await emitTicketsForOrder(admin, order.id);
    await sendOrderConfirmation(admin, order.id);
    return NextResponse.json({
      url: `${siteUrl}/checkout/sucesso?order_id=${order.id}`,
    });
  }

  // Organizador precisa estar apto a receber (Stripe Connect)
  const { data: pay } = await admin
    .from("organizer_payment_accounts")
    .select("stripe_account_id, charges_enabled")
    .eq("organizer_id", event.organizer_id)
    .maybeSingle();

  if (
    !pay?.stripe_account_id ||
    pay.stripe_account_id.startsWith("acct_seed_") ||
    !pay.charges_enabled
  ) {
    await admin.rpc("release_reservation", { p_order: order.id });
    return NextResponse.json(
      { error: "Organizador ainda não está habilitado para receber pagamentos." },
      { status: 400 },
    );
  }

  // taxa de serviço cobrada do comprador (item separado no checkout)
  if (feeCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "brl",
        unit_amount: feeCents,
        product_data: { name: "Taxa de serviço" },
      },
    });
  }

  // Destination charge: a plataforma cria a cobrança, retém a application_fee
  // e repassa o restante para a conta conectada do organizador.
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Método escolhido pelo comprador no app (a taxa já casa com ele).
      payment_method_types: [method],
      // Sessão expira em 1h → casa com a reserva de estoque (libera no 'expired').
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      line_items: lineItems,
      customer_email: email,
      metadata: { order_id: order.id },
      payment_intent_data: {
        application_fee_amount: feeCents,
        transfer_data: { destination: pay.stripe_account_id },
      },
      success_url: `${siteUrl}/checkout/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/eventos/${slug}`,
    });
  } catch (err) {
    // Ex.: método de pagamento (Pix) não ativado na conta, conta de destino
    // inválida, etc. Devolve o estoque e responde com JSON (nunca corpo vazio).
    console.error("checkout session:", err);
    await admin.rpc("release_reservation", { p_order: order.id });
    await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    const msg =
      method === "pix"
        ? "Pagamento via Pix indisponível no momento. Tente pagar com cartão."
        : "Não foi possível iniciar o pagamento. Tente novamente em instantes.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  await admin
    .from("orders")
    .update({ stripe_checkout_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({ url: session.url });
}
