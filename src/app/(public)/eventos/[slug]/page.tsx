import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Globe, MapPin, Ticket } from "lucide-react";
import { getEventDetail, getRelatedEvents } from "@/lib/queries/events";
import { FEE_PERCENT } from "@/lib/fees";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { TicketSelector } from "@/components/events/ticket-selector";
import { categoryLabel } from "@/lib/categories";
import { formatEventDate } from "@/lib/format";
import { ShareButton } from "@/components/events/share-button";
import { AddToCalendar } from "@/components/events/add-to-calendar";
import { FavoriteButton } from "@/components/events/favorite-button";
import { EventCard } from "@/components/events/event-card";
import { Countdown } from "@/components/events/countdown";
import { RecordView } from "@/components/events/record-view";
import { MobileBuyCta } from "@/components/events/mobile-buy-cta";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventDetail(slug);
  if (!event) return { title: "Evento não encontrado — Rolezz" };

  const description =
    event.description?.slice(0, 150) ?? "Garanta seu ingresso no Rolezz.";
  return {
    title: `${event.title} — Rolezz`,
    description,
    openGraph: {
      title: event.title,
      description,
      images: event.coverImageUrl ? [event.coverImageUrl] : undefined,
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventDetail(slug);
  if (!event) notFound();

  const related = await getRelatedEvents(event.category, event.id, 3);
  const [user, profile] = await Promise.all([
    getCurrentUser(),
    getCurrentProfile(),
  ]);
  const location = [event.venueName, [event.city, event.state].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join(" · ");

  // Menor preço entre os lotes compráveis (para o CTA fixo do mobile).
  const now = Date.now();
  const buyable = event.ticketTypes.filter((t) => {
    const closed = t.salesEndAt ? new Date(t.salesEndAt).getTime() < now : false;
    const notOpen = t.salesStartAt
      ? new Date(t.salesStartAt).getTime() > now
      : false;
    return t.remaining > 0 && t.status === "active" && !closed && !notOpen;
  });
  const minPriceCents = buyable.length
    ? Math.min(...buyable.map((t) => t.priceCents))
    : null;
  const soldOut = event.ticketTypes.length > 0 && buyable.length === 0;

  return (
    <div>
      <RecordView eventId={event.id} />
      {/* Capa */}
      <div className="relative h-60 w-full overflow-hidden bg-muted sm:h-80">
        {event.coverImageUrl ? (
          <Image
            src={event.coverImageUrl}
            alt={event.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-violet-600 to-fuchsia-500">
            <Ticket className="size-16 text-white/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pb-5 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur">
            {categoryLabel(event.category)}
          </span>
          <Countdown startsAt={event.startsAt} endsAt={event.endsAt} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/eventos"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Voltar para eventos
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Conteúdo */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {event.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              <ShareButton title={event.title} />
              <AddToCalendar
                title={event.title}
                startsAt={event.startsAt}
                endsAt={event.endsAt}
                location={location || undefined}
              />
              <FavoriteButton eventId={event.id} variant="inline" />
            </div>

            {event.soldCount > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                🎟️{" "}
                <span className="font-medium text-foreground">
                  {event.soldCount}
                </span>{" "}
                {event.soldCount === 1
                  ? "ingresso já vendido"
                  : "ingressos já vendidos"}
              </p>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-card">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <CalendarDays className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Data e hora</p>
                  <p className="truncate text-sm font-medium">
                    {formatEventDate(event.startsAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-card">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  {event.isOnline ? (
                    <Globe className="size-5" />
                  ) : (
                    <MapPin className="size-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Local</p>
                  <p className="truncate text-sm font-medium">
                    {event.isOnline ? "Evento online" : location || "A definir"}
                  </p>
                </div>
              </div>
            </div>

            {!event.isOnline && location && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  event.address || location,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <MapPin className="size-4" /> Ver no mapa
              </a>
            )}

            {event.organizer && (
              <div className="mt-5 flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-xs font-bold text-primary-foreground">
                  {event.organizer.name.charAt(0)}
                </span>
                <p className="text-sm text-muted-foreground">
                  Organizado por{" "}
                  <Link
                    href={`/produtor/${event.organizer.slug}`}
                    className="font-medium text-foreground transition-colors hover:text-primary hover:underline"
                  >
                    {event.organizer.name}
                  </Link>
                </p>
              </div>
            )}

            {event.description && (
              <div className="mt-8">
                <h2 className="mb-2 text-lg font-semibold">Sobre o evento</h2>
                <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                  {event.description}
                </p>
              </div>
            )}
          </div>

          {/* Ingressos */}
          <div id="ingressos" className="scroll-mt-24 lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <TicketSelector
                slug={event.slug}
                ticketTypes={event.ticketTypes}
                feePix={FEE_PERCENT.pix}
                feeCard={FEE_PERCENT.card}
                defaultName={profile?.full_name ?? ""}
                defaultEmail={user?.email ?? ""}
              />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-xl font-bold tracking-tight">
              Você também pode curtir
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </section>
        )}
      </div>

      <MobileBuyCta minPriceCents={minPriceCents} soldOut={soldOut} />
    </div>
  );
}
