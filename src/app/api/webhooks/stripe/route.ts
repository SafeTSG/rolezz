import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { emitTicketsForOrder } from "@/lib/orders";
import { sendOrderConfirmation } from "@/lib/email";
import type Stripe from "stripe";

/** Confirma o pedido pago (idempotente): baixa estoque, emite ingressos e envia e-mail. */
async function fulfillCheckout(
  admin: ReturnType<typeof createAdminClient>,
  session: Stripe.Checkout.Session,
): Promise<void> {
  const orderId = session.metadata?.order_id;
  if (!orderId) return;
  // Pix é assíncrono: só confirma quando o pagamento estiver de fato 'paid'.
  if (session.payment_status !== "paid") return;

  const { data: order } = await admin
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order || (order as { status: string }).status !== "pending") return;

  // baixa de estoque atômica + status pago
  await admin.rpc("confirm_order_paid", {
    p_order: orderId,
    p_session: session.id,
    p_intent:
      typeof session.payment_intent === "string" ? session.payment_intent : null,
  });
  // gera 1 ingresso por unidade (com QR) e envia por e-mail (no-op sem Resend)
  await emitTicketsForOrder(admin, orderId);
  await sendOrderConfirmation(admin, orderId);
}

/**
 * Webhook da Stripe — reage a eventos do Connect/Checkout de forma idempotente.
 *
 * Dev: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
 */
export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return new Response("Assinatura ausente", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    console.error("Falha ao verificar assinatura do webhook:", err);
    return new Response("Assinatura inválida", { status: 400 });
  }

  const admin = createAdminClient();

  // Idempotência: não reprocessa o mesmo evento.
  const { data: alreadyProcessed } = await admin
    .from("stripe_events")
    .select("id")
    .eq("id", event.id)
    .maybeSingle();

  if (alreadyProcessed) {
    return new Response("ok (duplicado)", { status: 200 });
  }

  try {
    switch (event.type) {
      // Cartão confirma no 'completed'; Pix/boleto confirmam no 'async_payment_succeeded'.
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        await fulfillCheckout(admin, event.data.object as Stripe.Checkout.Session);
        break;
      }

      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        // Pix não pago / sessão expirada → devolve o estoque reservado à fila.
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.order_id;
        if (orderId) {
          await admin.rpc("release_reservation", { p_order: orderId });
        }
        break;
      }

      case "account.updated": {
        // acompanha o onboarding do organizador no Connect
        const account = event.data.object as Stripe.Account;
        await admin
          .from("organizer_payment_accounts")
          .update({
            charges_enabled: account.charges_enabled ?? false,
            payouts_enabled: account.payouts_enabled ?? false,
          })
          .eq("stripe_account_id", account.id);
        break;
      }

      case "charge.refunded":
      case "charge.dispute.created": {
        // TODO: tratar reembolso/disputa (status do pedido + ingressos)
        break;
      }

      case "payment_intent.payment_failed": {
        // TODO: liberar estoque reservado / marcar pedido como cancelado
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error(`Erro ao processar ${event.type}:`, err);
    // Retorna 500 para a Stripe reentregar o evento mais tarde.
    return new Response("Erro ao processar evento", { status: 500 });
  }

  await admin.from("stripe_events").insert({ id: event.id, type: event.type });

  return new Response("ok", { status: 200 });
}
