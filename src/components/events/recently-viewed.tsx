"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import type { EventListItem } from "@/types/event";

const KEY = "rolezz:recent";

/** Linha "Vistos recentemente" — lê os IDs do localStorage e busca os eventos. */
export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [events, setEvents] = useState<EventListItem[] | null>(null);

  useEffect(() => {
    let active = true;
    let ids: string[] = [];
    try {
      const raw = window.localStorage.getItem(KEY);
      ids = raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      ids = [];
    }
    if (excludeId) ids = ids.filter((x) => x !== excludeId);
    ids = ids.slice(0, 4);

    if (ids.length === 0) {
      setEvents([]);
      return;
    }

    fetch(`/api/events/by-ids?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        const byId = new Map(
          (d.events as EventListItem[]).map((e) => [e.id, e]),
        );
        // preserva a ordem de visualização
        setEvents(
          ids
            .map((id) => byId.get(id))
            .filter((e): e is EventListItem => Boolean(e)),
        );
      })
      .catch(() => {
        if (active) setEvents([]);
      });

    return () => {
      active = false;
    };
  }, [excludeId]);

  if (!events || events.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-2 pt-8 sm:px-6 lg:px-8">
      <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold tracking-tight">
        <History className="size-6 text-muted-foreground" />
        Vistos recentemente
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>
    </section>
  );
}
