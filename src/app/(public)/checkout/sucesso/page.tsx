import Link from "next/link";
import QRCode from "qrcode";
import { CheckCircle2, Loader2, TicketX } from "lucide-react";
import { PollRefresh } from "@/components/checkout/poll-refresh";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatEventDate, maskCPF } from "@/lib/format";

export const dynamic = "force-dynamic";

const SELECT =
  "id, status, total_cents, buyer_email, " +
  "events(title, slug, starts_at, venue_name, city, state), " +
  "tickets(id, qr_code, status, attendee_name, attendee_document, ticket_types(name))";

type OrderResult = {
  id: string;
  status: string;
  buyer_email: string;
  events:
    | {
        title: string;
        starts_at: string;
        venue_name: string | null;
        city: string | null;
        state: string | null;
      }
    | null;
  tickets:
    | {
        id: string;
        qr_code: string;
        attendee_name: string | null;
        attendee_document: string | null;
        ticket_types: { name: string } | null;
      }[]
    | null;
};

export default async function CheckoutSucessoPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; order_id?: string }>;
}) {
  const { session_id, order_id } = await searchParams;
  const admin = createAdminClient();

  const lookup = order_id
    ? admin.from("orders").select(SELECT).eq("id", order_id)
    : admin.from("orders").select(SELECT).eq("stripe_checkout_session_id", session_id ?? "__none__");

  const { data } = await lookup.maybeSingle();
  const order = data as OrderResult | null;

  if (!order) {
    return (
      <Centered
        icon={<TicketX className="size-9 text-muted-foreground" />}
        tone="bg-secondary text-muted-foreground"
        title="Pedido não encontrado"
        subtitle="Verifique o link ou acesse seus ingressos pela sua conta."
      />
    );
  }

  if (order.status === "pending") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <PollRefresh />
        <div className="grid size-16 place-items-center rounded-full bg-accent text-primary">
          <Loader2 className="size-9 animate-spin" />
        </div>
        <h1 className="mt-4 text-xl font-bold">Confirmando seu pagamento…</h1>
        <p className="mt-1 text-muted-foreground">
          Pagou no <span className="font-medium text-foreground">Pix</span>? A
          confirmação leva alguns segundos. Esta página atualiza sozinha — pode
          deixá-la aberta.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          Você também receberá os ingressos por e-mail em{" "}
          <span className="font-medium text-foreground">{order.buyer_email}</span>.
        </p>
      </div>
    );
  }

  if (order.status !== "paid") {
    return (
      <Centered
        icon={<TicketX className="size-9 text-muted-foreground" />}
        tone="bg-secondary text-muted-foreground"
        title="Pagamento não confirmado"
        subtitle="Seu Pix pode ter expirado ou o pagamento não foi concluído. Você pode tentar uma nova compra."
      />
    );
  }

  const event = Array.isArray(order.events) ? order.events[0] : order.events;
  const tickets = order.tickets ?? [];
  const qrCodes = await Promise.all(
    tickets.map((t) => QRCode.toDataURL(t.qr_code, { width: 180, margin: 1 })),
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center text-center">
        <div className="grid size-16 place-items-center rounded-full bg-green-100 text-green-600 ring-8 ring-green-50">
          <CheckCircle2 className="size-9" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Compra confirmada!</h1>
        <p className="mt-1 text-muted-foreground">
          Enviamos a confirmação para{" "}
          <span className="font-medium text-foreground">{order.buyer_email}</span>.
        </p>
      </div>

      {event && (
        <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="text-lg font-semibold">{event.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatEventDate(event.starts_at)}
          </p>
          <p className="text-sm text-muted-foreground">
            {[event.venue_name, [event.city, event.state].filter(Boolean).join(", ")]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      )}

      <h3 className="mt-8 font-semibold">Seus ingressos ({tickets.length})</h3>
      <div className="mt-3 space-y-3">
        {tickets.map((t, i) => (
          <div
            key={t.id}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCodes[i]}
              alt="QR do ingresso"
              className="size-20 shrink-0 rounded-lg ring-1 ring-border"
              width={80}
              height={80}
            />
            <div className="min-w-0">
              <p className="font-medium">{t.ticket_types?.name ?? "Ingresso"}</p>
              {t.attendee_name && (
                <p className="truncate text-sm">
                  {t.attendee_name}
                  {t.attendee_document ? ` · ${maskCPF(t.attendee_document)}` : ""}
                </p>
              )}
              <p className="truncate font-mono text-xs text-muted-foreground">
                {t.qr_code}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/eventos"
          className="inline-block rounded-xl border border-border px-5 py-2.5 font-medium transition-colors hover:bg-secondary"
        >
          Explorar mais eventos
        </Link>
      </div>
    </div>
  );
}

function Centered({
  icon,
  tone,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  tone: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className={`grid size-16 place-items-center rounded-full ${tone}`}>
        {icon}
      </div>
      <h1 className="mt-4 text-xl font-bold">{title}</h1>
      <p className="mt-1 text-muted-foreground">{subtitle}</p>
      <Link
        href="/eventos"
        className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Ver eventos
      </Link>
    </div>
  );
}
