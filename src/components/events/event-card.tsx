import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { formatBRL, formatEventDate } from "@/lib/format";
import { categoryLabel } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { EventListItem } from "@/types/event";
import { FavoriteButton } from "@/components/events/favorite-button";

export function EventCard({ event }: { event: EventListItem }) {
  const price = event.isSoldOut
    ? "Esgotado"
    : event.minPriceCents === 0
      ? "Gratuito"
      : event.minPriceCents != null
        ? `A partir de ${formatBRL(event.minPriceCents)}`
        : "Em breve";

  const location = [
    event.venueName,
    [event.city, event.state].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/eventos/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-soft"
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {event.coverImageUrl ? (
          <Image
            src={event.coverImageUrl}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.07]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-violet-600 to-fuchsia-500">
            <Ticket className="size-10 text-white/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
          {categoryLabel(event.category)}
        </span>
        <FavoriteButton eventId={event.id} />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
          <CalendarDays className="size-4 shrink-0" />
          <span>{formatEventDate(event.startsAt)}</span>
        </div>

        <h3 className="line-clamp-2 font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
          {event.title}
        </h3>

        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{location}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <span
            className={cn(
              "text-sm font-semibold",
              event.isSoldOut ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {price}
          </span>
          <span className="text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            Ver detalhes →
          </span>
        </div>
      </div>
    </Link>
  );
}
