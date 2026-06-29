import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { EventDetail, EventListItem } from "@/types/event";

type Filters = {
  q?: string;
  category?: string;
  city?: string;
  sort?: string;
  free?: boolean;
  when?: string;
};

/** Intervalo [from, to) em ISO para o filtro "quando". null = sem filtro. */
function dateRange(when: string): { from: string; to: string } | null {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (when === "today") {
    const to = new Date(startOfDay);
    to.setDate(to.getDate() + 1);
    return { from: startOfDay.toISOString(), to: to.toISOString() };
  }
  if (when === "weekend") {
    const day = startOfDay.getDay(); // 0=dom … 6=sáb
    const daysUntilSat = day === 0 ? -1 : 6 - day;
    const sat = new Date(startOfDay);
    sat.setDate(sat.getDate() + daysUntilSat);
    const mon = new Date(sat);
    mon.setDate(mon.getDate() + 2);
    const from = sat < startOfDay ? startOfDay : sat;
    return { from: from.toISOString(), to: mon.toISOString() };
  }
  if (when === "month") {
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { from: startOfDay.toISOString(), to: to.toISOString() };
  }
  return null;
}

type EventRow = {
  id: string;
  title: string;
  slug: string;
  category: string;
  cover_image_url: string | null;
  city: string | null;
  state: string | null;
  venue_name: string | null;
  starts_at: string;
  organizers: { name: string } | { name: string }[] | null;
  ticket_types:
    | { price_cents: number; quantity_total: number; quantity_sold: number }[]
    | null;
};

function mapEvent(row: EventRow): EventListItem {
  const org = Array.isArray(row.organizers) ? row.organizers[0] : row.organizers;
  const types = row.ticket_types ?? [];
  const available = types.filter((t) => t.quantity_total - t.quantity_sold > 0);
  const pool = available.length ? available : types;
  const minPriceCents = pool.length
    ? Math.min(...pool.map((t) => t.price_cents))
    : null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    coverImageUrl: row.cover_image_url,
    city: row.city,
    state: row.state,
    venueName: row.venue_name,
    startsAt: row.starts_at,
    organizerName: org?.name ?? null,
    minPriceCents,
    isSoldOut: types.length > 0 && available.length === 0,
  };
}

const LIST_SELECT =
  "id, title, slug, category, cover_image_url, city, state, venue_name, starts_at, " +
  "organizers(name), ticket_types(price_cents, quantity_total, quantity_sold)";

/** Lista eventos publicados, com filtros opcionais (busca por título, categoria, cidade). */
export async function getPublishedEvents(
  filters: Filters = {},
): Promise<EventListItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from("events")
    .select(LIST_SELECT)
    .eq("status", "published")
    .order("starts_at", { ascending: true });

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.city) query = query.eq("city", filters.city);
  if (filters.when) {
    const range = dateRange(filters.when);
    if (range) {
      query = query.gte("starts_at", range.from).lt("starts_at", range.to);
    }
  }
  if (filters.q) {
    // Remove controles do PostgREST (,()) e curingas do ilike (% _ * \) →
    // busca literal, sem injeção de condição nem surpresa de wildcard.
    const q = filters.q
      .replace(/[,()%_*\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (q) {
      query = query.or(
        `title.ilike.%${q}%,city.ilike.%${q}%,venue_name.ilike.%${q}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    console.error("getPublishedEvents:", error.message);
    return [];
  }
  let events = (data as unknown as EventRow[]).map(mapEvent);

  // Filtros/ordenação derivados do preço (calculado após o mapeamento).
  if (filters.free) {
    events = events.filter((e) => e.minPriceCents === 0);
  }
  if (filters.sort === "price") {
    events = [...events].sort(
      (a, b) => (a.minPriceCents ?? Infinity) - (b.minPriceCents ?? Infinity),
    );
  }
  return events;
}

/** Cidades distintas com eventos publicados (para o filtro). */
export async function getEventCities(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("city")
    .eq("status", "published")
    .not("city", "is", null);

  const set = new Set<string>(
    (data ?? []).map((r: { city: string | null }) => r.city!).filter(Boolean),
  );
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

const DETAIL_SELECT =
  "id, title, slug, description, category, cover_image_url, venue_name, address, city, state, is_online, starts_at, ends_at, " +
  "organizers(name, slug, description, logo_url), " +
  "ticket_types(id, name, description, price_cents, quantity_total, quantity_sold, max_per_order, status, sales_start_at, sales_end_at, sort_order)";

/** Detalhe de um evento publicado (por slug). null se não existir/não publicado. */
export const getEventDetail = cache(async (
  slug: string,
): Promise<EventDetail | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(DETAIL_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  // sem tipos gerados do banco: normalizamos manualmente
  const row = data as unknown as Record<string, unknown>;
  const orgRaw = row.organizers as
    | { name: string; slug: string; description: string | null; logo_url: string | null }
    | { name: string; slug: string; description: string | null; logo_url: string | null }[]
    | null;
  const org = Array.isArray(orgRaw) ? orgRaw[0] : orgRaw;

  type RawType = {
    id: string;
    name: string;
    description: string | null;
    price_cents: number;
    quantity_total: number;
    quantity_sold: number;
    max_per_order: number;
    status: string;
    sales_start_at: string | null;
    sales_end_at: string | null;
    sort_order: number;
  };
  const rawTypes = (row.ticket_types as RawType[] | null) ?? [];
  const soldCount = rawTypes.reduce((s, t) => s + (t.quantity_sold ?? 0), 0);

  return {
    id: row.id as string,
    title: row.title as string,
    slug: row.slug as string,
    description: (row.description as string | null) ?? null,
    category: row.category as string,
    coverImageUrl: (row.cover_image_url as string | null) ?? null,
    venueName: (row.venue_name as string | null) ?? null,
    address: (row.address as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    state: (row.state as string | null) ?? null,
    isOnline: Boolean(row.is_online),
    startsAt: row.starts_at as string,
    endsAt: (row.ends_at as string | null) ?? null,
    soldCount,
    organizer: org
      ? {
          name: org.name,
          slug: org.slug,
          description: org.description,
          logoUrl: org.logo_url,
        }
      : null,
    ticketTypes: rawTypes
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        priceCents: t.price_cents,
        remaining: Math.max(0, t.quantity_total - t.quantity_sold),
        maxPerOrder: t.max_per_order,
        status: t.status,
        salesStartAt: t.sales_start_at,
        salesEndAt: t.sales_end_at,
      })),
  };
});

/** Eventos publicados a partir de uma lista de IDs (para a página de favoritos). */
export async function getPublishedEventsByIds(
  ids: string[],
): Promise<EventListItem[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(LIST_SELECT)
    .eq("status", "published")
    .in("id", ids)
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("getPublishedEventsByIds:", error.message);
    return [];
  }
  return (data as unknown as EventRow[]).map(mapEvent);
}

/** Eventos publicados de uma produtora específica. */
export async function getPublishedEventsByOrganizer(
  organizerId: string,
): Promise<EventListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(LIST_SELECT)
    .eq("status", "published")
    .eq("organizer_id", organizerId)
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("getPublishedEventsByOrganizer:", error.message);
    return [];
  }
  return (data as unknown as EventRow[]).map(mapEvent);
}

/** Outros eventos publicados da mesma categoria (para "você também pode curtir"). */
export async function getRelatedEvents(
  category: string,
  excludeId: string,
  limit = 3,
): Promise<EventListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(LIST_SELECT)
    .eq("status", "published")
    .eq("category", category)
    .neq("id", excludeId)
    .order("starts_at", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("getRelatedEvents:", error.message);
    return [];
  }
  return (data as unknown as EventRow[]).map(mapEvent);
}

/** Eventos "em alta": publicados ordenados por ingressos vendidos (desc). */
export async function getTrendingEvents(limit = 4): Promise<EventListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(LIST_SELECT)
    .eq("status", "published");

  if (error) {
    console.error("getTrendingEvents:", error.message);
    return [];
  }
  const rows = data as unknown as EventRow[];
  const soldOf = (r: EventRow) =>
    (r.ticket_types ?? []).reduce((s, t) => s + (t.quantity_sold ?? 0), 0);

  return [...rows]
    .sort((a, b) => soldOf(b) - soldOf(a))
    .slice(0, limit)
    .map(mapEvent);
}
