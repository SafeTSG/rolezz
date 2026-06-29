import { getPublishedEvents, getEventCities } from "@/lib/queries/events";
import { EventCard } from "@/components/events/event-card";
import { EventFilters } from "@/components/events/event-filters";
import { CalendarX } from "lucide-react";

export const metadata = {
  title: "Eventos — Rolezz",
};

type SearchParams = {
  q?: string;
  category?: string;
  city?: string;
  sort?: string;
  free?: string;
  when?: string;
};

export default async function EventosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, category, city, sort, free, when } = await searchParams;

  const [events, cities] = await Promise.all([
    getPublishedEvents({ q, category, city, sort, free: free === "1", when }),
    getEventCities(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">Explorar eventos</h1>
      <p className="mt-1.5 text-muted-foreground">
        Descubra o que está rolando perto de você.
      </p>

      <div className="mt-7">
        <EventFilters cities={cities} />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {events.length} evento(s) encontrado(s)
      </p>

      {events.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <div className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <CalendarX className="size-6" />
          </div>
          <p className="font-medium">Nenhum evento encontrado</p>
          <p className="text-sm text-muted-foreground">
            Tente ajustar a busca ou os filtros.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
