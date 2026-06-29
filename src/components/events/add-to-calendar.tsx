"use client";

import { CalendarPlus } from "lucide-react";

function toICSDate(iso: string): string {
  // → YYYYMMDDTHHMMSSZ (UTC)
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function escapeICS(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");
}

export function AddToCalendar({
  title,
  startsAt,
  endsAt,
  location,
  url,
}: {
  title: string;
  startsAt: string;
  endsAt?: string | null;
  location?: string | null;
  url?: string;
}) {
  function download() {
    // Sem fim definido: assume 3h de duração.
    const end =
      endsAt ??
      new Date(new Date(startsAt).getTime() + 3 * 60 * 60 * 1000).toISOString();

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Rolezz//PT-BR//",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@rolezz`,
      `DTSTAMP:${toICSDate(new Date().toISOString())}`,
      `DTSTART:${toICSDate(startsAt)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:${escapeICS(title)}`,
      location ? `LOCATION:${escapeICS(location)}` : "",
      url ? `URL:${url}` : "",
      "END:VEVENT",
      "END:VCALENDAR",
    ].filter(Boolean);

    const blob = new Blob([lines.join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `${title.replace(/[^\w-]+/g, "-").slice(0, 50) || "evento"}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
  }

  return (
    <button
      type="button"
      onClick={download}
      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
    >
      <CalendarPlus className="size-4" />
      Agenda
    </button>
  );
}
