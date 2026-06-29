import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import type { EventListItem } from "@/types/event";

export function EventSection({
  title,
  events,
  viewAllHref,
  icon,
}: {
  title: string;
  events: EventListItem[];
  viewAllHref?: string;
  icon?: React.ReactNode;
}) {
  if (events.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-2 pt-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          {icon}
          {title}
        </h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Ver todos <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>
    </section>
  );
}
