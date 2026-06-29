import { createClient } from "@/lib/supabase/server";

export type MyTicket = {
  id: string;
  qrCode: string;
  status: string;
  ticketName: string | null;
  attendeeName: string | null;
  document: string | null;
};

export type MyOrder = {
  id: string;
  createdAt: string;
  status: string;
  totalCents: number;
  event: {
    title: string;
    slug: string;
    startsAt: string;
    venueName: string | null;
    city: string | null;
    state: string | null;
  } | null;
  refundRequestStatus: string | null;
  tickets: MyTicket[];
};

type EventEmbed = {
  title: string;
  slug: string;
  starts_at: string;
  venue_name: string | null;
  city: string | null;
  state: string | null;
};

type TicketEmbed = {
  id: string;
  qr_code: string;
  status: string;
  attendee_name: string | null;
  attendee_document: string | null;
  ticket_types: { name: string } | { name: string }[] | null;
};

type Row = {
  id: string;
  created_at: string;
  status: string;
  total_cents: number;
  events: EventEmbed | EventEmbed[] | null;
  tickets: TicketEmbed[] | null;
  refund_requests: { status: string }[] | null;
};

/** Pedidos pagos do cliente logado, com seus ingressos. */
export async function getMyOrders(): Promise<MyOrder[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("orders")
    .select(
      "id, created_at, status, total_cents, events(title, slug, starts_at, venue_name, city, state), tickets(id, qr_code, status, attendee_name, attendee_document, ticket_types(name)), refund_requests(status)",
    )
    .eq("customer_id", user.id)
    .in("status", ["paid", "refunded"])
    .order("created_at", { ascending: false });

  const rows = (data as unknown as Row[]) ?? [];

  return rows.map((o) => {
    const event = Array.isArray(o.events) ? o.events[0] : o.events;
    const tickets = (o.tickets ?? []).map((t) => {
      const tt = Array.isArray(t.ticket_types)
        ? t.ticket_types[0]
        : t.ticket_types;
      return {
        id: t.id,
        qrCode: t.qr_code,
        status: t.status,
        ticketName: tt?.name ?? null,
        attendeeName: t.attendee_name,
        document: t.attendee_document,
      };
    });

    const reqs = o.refund_requests ?? [];
    const refundRequestStatus = reqs.some((r) => r.status === "pending")
      ? "pending"
      : reqs.some((r) => r.status === "denied")
        ? "denied"
        : null;

    return {
      id: o.id,
      createdAt: o.created_at,
      status: o.status,
      totalCents: o.total_cents,
      event: event
        ? {
            title: event.title,
            slug: event.slug,
            startsAt: event.starts_at,
            venueName: event.venue_name,
            city: event.city,
            state: event.state,
          }
        : null,
      refundRequestStatus,
      tickets,
    };
  });
}
