import Link from "next/link";
import { CalendarDays, Plus, Ticket, TrendingUp } from "lucide-react";
import {
  getCurrentOrganizer,
  getOrganizerEvents,
  getOrganizerMetrics,
} from "@/lib/queries/dashboard";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatBRL, formatEventDate } from "@/lib/format";

export const metadata = { title: "Painel — Rolezz" };

export default async function DashboardPage() {
  const organizer = await getCurrentOrganizer();
  const events = organizer ? await getOrganizerEvents(organizer.id) : [];
  const metrics = await getOrganizerMetrics(events.map((e) => e.id));

  const cards = [
    { label: "Eventos", value: String(events.length), icon: CalendarDays },
    { label: "Ingressos vendidos", value: String(metrics.ticketsSold), icon: Ticket },
    { label: "Receita", value: formatBRL(metrics.revenueCents), icon: TrendingUp },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Painel do organizador</h1>
          <p className="mt-1 text-muted-foreground">
            {organizer?.name ?? "Sua produtora"}
            {organizer && (
              <>
                {" · "}
                <Link
                  href={`/produtor/${organizer.slug}`}
                  className="text-primary hover:underline"
                >
                  ver página pública
                </Link>
              </>
            )}
          </p>
        </div>
        <Link
          href="/dashboard/eventos/novo"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99]"
        >
          <Plus className="size-4" /> Criar evento
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-4" />
                </span>
                {c.label}
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight">{c.value}</p>
            </div>
          );
        })}
      </div>

      <h2 className="mt-8 text-lg font-semibold">Seus eventos</h2>
      {events.length === 0 ? (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-6 text-white">
            <h3 className="text-lg font-semibold">Bem-vindo(a) ao Rolezz! 🎉</h3>
            <p className="mt-1 text-sm text-violet-100">
              Em 3 passos seu primeiro rolê já está vendendo.
            </p>
          </div>
          <ol className="divide-y divide-border">
            {[
              {
                n: "1",
                title: "Crie seu evento",
                desc: "Capa, data, local e lotes de ingresso.",
                href: "/dashboard/eventos/novo",
                cta: "Criar evento",
              },
              {
                n: "2",
                title: "Conecte os pagamentos",
                desc: "Receba o repasse automático na sua conta (Stripe).",
                href: "/dashboard/pagamentos",
                cta: "Configurar",
              },
              {
                n: "3",
                title: "Publique e compartilhe",
                desc: "Deixe o evento público e divulgue o link pra vender.",
                href: "",
                cta: "",
              },
            ].map((s) => (
              <li key={s.n} className="flex items-center gap-4 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                  {s.n}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
                {s.href && (
                  <Link
                    href={s.href}
                    className="shrink-0 rounded-lg border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary"
                  >
                    {s.cta}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          {events.map((e) => (
            <Link
              key={e.id}
              href={`/dashboard/eventos/${e.id}`}
              className="flex items-center gap-4 p-4 transition-colors hover:bg-secondary/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{e.title}</p>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {formatEventDate(e.startsAt)}
                  {e.city ? ` · ${e.city}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="font-semibold tabular-nums">
                  {e.ticketsSold}/{e.ticketsTotal}
                </p>
                <p className="text-muted-foreground">ingressos</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
