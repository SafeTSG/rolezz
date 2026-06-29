"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const PILL =
  "inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur";

export function Countdown({
  startsAt,
  endsAt,
}: {
  startsAt: string;
  endsAt?: string | null;
}) {
  const start = new Date(startsAt).getTime();
  const end = endsAt ? new Date(endsAt).getTime() : start + 3 * 3600 * 1000;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Evita mismatch de hidratação: só renderiza após montar no cliente.
  if (now === null) return null;

  if (now >= end) {
    return (
      <span className={cn(PILL, "text-muted-foreground")}>
        <CalendarClock className="size-3.5" /> Evento encerrado
      </span>
    );
  }
  if (now >= start) {
    return (
      <span className={cn(PILL, "text-rose-600")}>
        <Flame className="size-3.5" /> Rolando agora
      </span>
    );
  }

  const totalMin = Math.floor((start - now) / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;

  let label: string;
  if (days >= 1) label = `Faltam ${days} ${days === 1 ? "dia" : "dias"}`;
  else if (hours >= 1) label = `Faltam ${hours}h ${mins}m`;
  else label = `Faltam ${mins} min`;

  const urgent = days < 1;
  return (
    <span className={cn(PILL, urgent ? "text-rose-600" : "text-primary")}>
      {urgent ? (
        <Flame className="size-3.5" />
      ) : (
        <CalendarClock className="size-3.5" />
      )}
      {label}
    </span>
  );
}
