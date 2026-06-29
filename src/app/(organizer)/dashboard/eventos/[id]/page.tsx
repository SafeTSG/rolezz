import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, QrCode, Receipt, Trash2 } from "lucide-react";
import {
  getCurrentOrganizer,
  getEventAnalytics,
  getManageEvent,
} from "@/lib/queries/dashboard";
import { EventAnalyticsPanel } from "@/components/dashboard/event-analytics";
import {
  createTicketType,
  deleteTicketType,
  setEventStatus,
  updateEvent,
} from "@/app/(organizer)/dashboard/actions";
import { EventForm } from "@/components/dashboard/event-form";
import { AddLoteForm } from "@/components/dashboard/add-lote-form";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatBRL } from "@/lib/format";

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

const outlineBtn =
  "inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary";

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organizer = await getCurrentOrganizer();
  if (!organizer) notFound();

  const event = await getManageEvent(id, organizer.id);
  if (!event) notFound();

  const isPublished = event.status === "published";
  const hasLotes = event.ticketTypes.length > 0;
  const analytics = await getEventAnalytics(event.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Voltar ao painel
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{event.title}</h1>
          <StatusBadge status={event.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isPublished && (
            <Link href={`/eventos/${event.slug}`} className={outlineBtn}>
              <ExternalLink className="size-4" /> Ver página
            </Link>
          )}
          <Link href={`/dashboard/eventos/${event.id}/checkin`} className={outlineBtn}>
            <QrCode className="size-4" /> Check-in
          </Link>
          <Link href={`/dashboard/eventos/${event.id}/vendas`} className={outlineBtn}>
            <Receipt className="size-4" /> Vendas
          </Link>
          <form
            action={setEventStatus.bind(
              null,
              event.id,
              isPublished ? "draft" : "published",
            )}
          >
            <button
              disabled={!isPublished && !hasLotes}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50"
            >
              {isPublished ? "Despublicar" : "Publicar"}
            </button>
          </form>
        </div>
      </div>
      {!isPublished && !hasLotes && (
        <p className="mt-2 text-sm text-muted-foreground">
          Adicione ao menos um lote para poder publicar.
        </p>
      )}

      {/* Desempenho */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Desempenho</h2>
        <div className="mt-3">
          <EventAnalyticsPanel data={analytics} />
        </div>
      </section>

      {/* Lotes */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Lotes de ingresso</h2>
        <div className="mt-3 rounded-2xl border border-border bg-card p-5 shadow-card">
          {hasLotes ? (
            <div className="divide-y divide-border">
              {event.ticketTypes.map((t) => (
                <div key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {t.priceCents === 0 ? "Gratuito" : formatBRL(t.priceCents)} ·{" "}
                      <span className="tabular-nums">
                        {t.quantitySold}/{t.quantityTotal}
                      </span>{" "}
                      vendidos
                    </p>
                  </div>
                  {t.quantitySold === 0 && (
                    <form action={deleteTicketType.bind(null, event.id, t.id)}>
                      <button
                        aria-label={`Remover ${t.name}`}
                        className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mb-4 text-sm text-muted-foreground">
              Nenhum lote ainda. Crie o primeiro abaixo.
            </p>
          )}

          <div className="mt-4 border-t border-border pt-4">
            <AddLoteForm action={createTicketType.bind(null, event.id)} />
          </div>
        </div>
      </section>

      {/* Edição do evento */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Detalhes do evento</h2>
        <div className="mt-3 rounded-2xl border border-border bg-card p-6 shadow-card">
          <EventForm
            action={updateEvent.bind(null, event.id)}
            submitLabel="Salvar alterações"
            defaultValues={{
              title: event.title,
              description: event.description ?? "",
              category: event.category,
              startsAt: toLocalInput(event.startsAt),
              endsAt: event.endsAt ? toLocalInput(event.endsAt) : "",
              isOnline: event.isOnline,
              venueName: event.venueName ?? "",
              address: event.address ?? "",
              city: event.city ?? "",
              state: event.state ?? "",
              coverImageUrl: event.coverImageUrl ?? "",
            }}
          />
        </div>
      </section>
    </div>
  );
}
