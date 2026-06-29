import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type Organizer = { id: string; name: string; slug: string };

export type OrganizerEvent = {
  id: string;
  title: string;
  slug: string;
  status: string;
  category: string;
  startsAt: string;
  city: string | null;
  coverImageUrl: string | null;
  ticketsSold: number;
  ticketsTotal: number;
};

export type ManageTicketType = {
  id: string;
  name: string;
  priceCents: number;
  quantityTotal: number;
  quantitySold: number;
  maxPerOrder: number;
  status: string;
};

export type ManageEvent = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  slug: string;
  coverImageUrl: string | null;
  venueName: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  isOnline: boolean;
  startsAt: string;
  endsAt: string | null;
  ticketTypes: ManageTicketType[];
};

/** Produtora do usuário logado. Cria uma padrão se ainda não existir. */
export async function getCurrentOrganizer(): Promise<Organizer | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("organizers")
    .select("id, name, slug")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (data) return data as Organizer;

  const admin = createAdminClient();
  const slug = `produtora-${Math.random().toString(36).slice(2, 8)}`;
  const { data: created } = await admin
    .from("organizers")
    .insert({ owner_id: user.id, name: "Minha Produtora", slug })
    .select("id, name, slug")
    .single();

  return (created as Organizer | null) ?? null;
}

/** Eventos da produtora (inclui rascunhos), com contagem de ingressos. */
export async function getOrganizerEvents(
  organizerId: string,
): Promise<OrganizerEvent[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title, slug, status, category, starts_at, city, cover_image_url, ticket_types(quantity_total, quantity_sold)",
    )
    .eq("organizer_id", organizerId)
    .order("starts_at", { ascending: true });

  type Row = {
    id: string;
    title: string;
    slug: string;
    status: string;
    category: string;
    starts_at: string;
    city: string | null;
    cover_image_url: string | null;
    ticket_types: { quantity_total: number; quantity_sold: number }[] | null;
  };

  return ((data as unknown as Row[]) ?? []).map((e) => {
    const types = e.ticket_types ?? [];
    return {
      id: e.id,
      title: e.title,
      slug: e.slug,
      status: e.status,
      category: e.category,
      startsAt: e.starts_at,
      city: e.city,
      coverImageUrl: e.cover_image_url,
      ticketsSold: types.reduce((s, t) => s + (t.quantity_sold ?? 0), 0),
      ticketsTotal: types.reduce((s, t) => s + (t.quantity_total ?? 0), 0),
    };
  });
}

/** Receita (face value) e ingressos emitidos para um conjunto de eventos. */
export async function getOrganizerMetrics(
  eventIds: string[],
): Promise<{ revenueCents: number; ticketsSold: number }> {
  if (eventIds.length === 0) return { revenueCents: 0, ticketsSold: 0 };
  const supabase = await createClient();

  const { data: paid } = await supabase
    .from("orders")
    .select("subtotal_cents")
    .eq("status", "paid")
    .in("event_id", eventIds);

  const revenueCents = ((paid as { subtotal_cents: number }[] | null) ?? []).reduce(
    (s, o) => s + (o.subtotal_cents ?? 0),
    0,
  );

  const { count } = await supabase
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .in("event_id", eventIds);

  return { revenueCents, ticketsSold: count ?? 0 };
}

/** Evento para gestão (somente da própria produtora). */
export async function getManageEvent(
  id: string,
  organizerId: string,
): Promise<ManageEvent | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title, description, category, status, slug, cover_image_url, venue_name, address, city, state, is_online, starts_at, ends_at, ticket_types(id, name, price_cents, quantity_total, quantity_sold, max_per_order, status, sort_order)",
    )
    .eq("id", id)
    .eq("organizer_id", organizerId)
    .maybeSingle();

  if (!data) return null;
  const e = data as unknown as Record<string, unknown>;

  type RawType = {
    id: string;
    name: string;
    price_cents: number;
    quantity_total: number;
    quantity_sold: number;
    max_per_order: number;
    status: string;
    sort_order: number;
  };
  const rawTypes = (e.ticket_types as RawType[] | null) ?? [];

  return {
    id: e.id as string,
    title: e.title as string,
    description: (e.description as string | null) ?? null,
    category: e.category as string,
    status: e.status as string,
    slug: e.slug as string,
    coverImageUrl: (e.cover_image_url as string | null) ?? null,
    venueName: (e.venue_name as string | null) ?? null,
    city: (e.city as string | null) ?? null,
    state: (e.state as string | null) ?? null,
    address: (e.address as string | null) ?? null,
    isOnline: Boolean(e.is_online),
    startsAt: e.starts_at as string,
    endsAt: (e.ends_at as string | null) ?? null,
    ticketTypes: rawTypes
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t) => ({
        id: t.id,
        name: t.name,
        priceCents: t.price_cents,
        quantityTotal: t.quantity_total,
        quantitySold: t.quantity_sold,
        maxPerOrder: t.max_per_order,
        status: t.status,
      })),
  };
}

export type EventAnalytics = {
  revenueCents: number;
  ordersCount: number;
  ticketsSold: number;
  capacity: number;
  occupancy: number;
  checkedIn: number;
  avgTicketCents: number;
  salesByDay: { day: string; tickets: number; revenueCents: number }[];
  byLote: {
    name: string;
    sold: number;
    total: number;
    priceCents: number;
    revenueCents: number;
  }[];
};

/** Métricas detalhadas de um evento (receita, ocupação, série temporal, por lote). */
export async function getEventAnalytics(
  eventId: string,
): Promise<EventAnalytics> {
  const supabase = await createClient();

  // Lotes → ocupação, vendidos e receita por lote
  const { data: typesData } = await supabase
    .from("ticket_types")
    .select("name, price_cents, quantity_total, quantity_sold, sort_order")
    .eq("event_id", eventId);

  type T = {
    name: string;
    price_cents: number;
    quantity_total: number;
    quantity_sold: number;
    sort_order: number;
  };
  const types = ((typesData as T[] | null) ?? []).sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const ticketsSold = types.reduce((s, t) => s + (t.quantity_sold ?? 0), 0);
  const capacity = types.reduce((s, t) => s + (t.quantity_total ?? 0), 0);
  const byLote = types.map((t) => ({
    name: t.name,
    sold: t.quantity_sold ?? 0,
    total: t.quantity_total ?? 0,
    priceCents: t.price_cents,
    revenueCents: (t.quantity_sold ?? 0) * t.price_cents,
  }));

  // Pedidos pagos → receita, contagem e série temporal por dia
  const { data: ordersData } = await supabase
    .from("orders")
    .select("subtotal_cents, created_at, order_items(quantity)")
    .eq("event_id", eventId)
    .eq("status", "paid");

  type O = {
    subtotal_cents: number;
    created_at: string;
    order_items: { quantity: number }[] | null;
  };
  const orders = (ordersData as O[] | null) ?? [];
  const revenueCents = orders.reduce((s, o) => s + (o.subtotal_cents ?? 0), 0);

  const byDay = new Map<string, { tickets: number; revenueCents: number }>();
  for (const o of orders) {
    const day = o.created_at.slice(0, 10); // YYYY-MM-DD
    const tickets = (o.order_items ?? []).reduce(
      (s, i) => s + (i.quantity ?? 0),
      0,
    );
    const cur = byDay.get(day) ?? { tickets: 0, revenueCents: 0 };
    cur.tickets += tickets;
    cur.revenueCents += o.subtotal_cents ?? 0;
    byDay.set(day, cur);
  }
  const salesByDay = [...byDay.entries()]
    .map(([day, v]) => ({ day, tickets: v.tickets, revenueCents: v.revenueCents }))
    .sort((a, b) => a.day.localeCompare(b.day));

  // Check-ins
  const { count: checkedIn } = await supabase
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("status", "used");

  return {
    revenueCents,
    ordersCount: orders.length,
    ticketsSold,
    capacity,
    occupancy: capacity > 0 ? ticketsSold / capacity : 0,
    checkedIn: checkedIn ?? 0,
    avgTicketCents: ticketsSold > 0 ? Math.round(revenueCents / ticketsSold) : 0,
    salesByDay,
    byLote,
  };
}

/** Total de ingressos e quantos já fizeram check-in para um evento. */
export async function getCheckinStats(
  eventId: string,
): Promise<{ total: number; checkedIn: number }> {
  const supabase = await createClient();

  const { count: total } = await supabase
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId);

  const { count: checkedIn } = await supabase
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("status", "used");

  return { total: total ?? 0, checkedIn: checkedIn ?? 0 };
}

export type EventOrder = {
  id: string;
  buyerEmail: string;
  buyerName: string | null;
  buyerCpf: string | null;
  status: string;
  totalCents: number;
  createdAt: string;
  ticketsCount: number;
};

/** Pedidos pagos/reembolsados de um evento (tela de vendas). */
export async function getEventOrders(eventId: string): Promise<EventOrder[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select(
      "id, buyer_email, buyer_name, buyer_cpf, status, total_cents, created_at, order_items(quantity)",
    )
    .eq("event_id", eventId)
    .in("status", ["paid", "refunded"])
    .order("created_at", { ascending: false });

  type Row = {
    id: string;
    buyer_email: string;
    buyer_name: string | null;
    buyer_cpf: string | null;
    status: string;
    total_cents: number;
    created_at: string;
    order_items: { quantity: number }[] | null;
  };

  return ((data as unknown as Row[]) ?? []).map((o) => ({
    id: o.id,
    buyerEmail: o.buyer_email,
    buyerName: o.buyer_name,
    buyerCpf: o.buyer_cpf,
    status: o.status,
    totalCents: o.total_cents,
    createdAt: o.created_at,
    ticketsCount: (o.order_items ?? []).reduce(
      (s, i) => s + (i.quantity ?? 0),
      0,
    ),
  }));
}

export type OrganizerProfile = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
};

/** Perfil completo da produtora do usuário logado (para edição). */
export async function getOrganizerProfile(): Promise<OrganizerProfile | null> {
  const organizer = await getCurrentOrganizer();
  if (!organizer) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("organizers")
    .select("id, name, slug, description, logo_url")
    .eq("id", organizer.id)
    .maybeSingle();
  if (!data) return null;

  const o = data as {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    logo_url: string | null;
  };
  return {
    id: o.id,
    name: o.name,
    slug: o.slug,
    description: o.description,
    logoUrl: o.logo_url,
  };
}

export type RefundRequest = {
  id: string;
  reason: string | null;
  createdAt: string;
  orderId: string;
  buyerEmail: string;
  totalCents: number;
  eventTitle: string;
};

/** Solicitações de reembolso pendentes dos eventos do organizador. */
export async function getRefundRequests(
  organizerId: string,
): Promise<RefundRequest[]> {
  const admin = createAdminClient();
  const { data: evs } = await admin
    .from("events")
    .select("id, title")
    .eq("organizer_id", organizerId);
  const events = (evs as { id: string; title: string }[] | null) ?? [];
  if (events.length === 0) return [];
  const titleById = new Map(events.map((e) => [e.id, e.title]));

  const { data } = await admin
    .from("refund_requests")
    .select(
      "id, reason, created_at, order_id, event_id, orders(buyer_email, total_cents)",
    )
    .eq("status", "pending")
    .in(
      "event_id",
      events.map((e) => e.id),
    )
    .order("created_at", { ascending: true });

  type Row = {
    id: string;
    reason: string | null;
    created_at: string;
    order_id: string;
    event_id: string;
    orders:
      | { buyer_email: string; total_cents: number }
      | { buyer_email: string; total_cents: number }[]
      | null;
  };

  return ((data as unknown as Row[]) ?? []).map((r) => {
    const ord = Array.isArray(r.orders) ? r.orders[0] : r.orders;
    return {
      id: r.id,
      reason: r.reason,
      createdAt: r.created_at,
      orderId: r.order_id,
      buyerEmail: ord?.buyer_email ?? "—",
      totalCents: ord?.total_cents ?? 0,
      eventTitle: titleById.get(r.event_id) ?? "Evento",
    };
  });
}
