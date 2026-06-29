"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { EventCardSkeleton } from "@/components/events/event-card-skeleton";
import { useFavorites } from "@/lib/use-favorites";
import type { EventListItem } from "@/types/event";

export default function FavoritosPage() {
  const { ids, ready } = useFavorites();
  const [events, setEvents] = useState<EventListItem[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setEvents([]);
      return;
    }
    let active = true;
    setEvents(null);
    fetch(`/api/events/by-ids?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setEvents((d.events as EventListItem[]) ?? []);
      })
      .catch(() => {
        if (active) setEvents([]);
      });
    return () => {
      active = false;
    };
  }, [ids, ready]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">Favoritos</h1>
      <p className="mt-1.5 text-muted-foreground">
        Os rolês que você salvou pra não perder.
      </p>

      {!ready || events === null ? (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mt-7 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <div className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Heart className="size-6" />
          </div>
          <p className="font-medium">Você ainda não salvou nenhum rolê</p>
          <Link
            href="/eventos"
            className="text-sm font-medium text-primary hover:underline"
          >
            Explorar eventos
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}
    </div>
  );
}
