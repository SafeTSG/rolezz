import { Gauge, QrCode, Receipt, Ticket, TrendingUp } from "lucide-react";
import { formatBRL } from "@/lib/format";
import type { EventAnalytics } from "@/lib/queries/dashboard";

function dayLabel(day: string): string {
  // "YYYY-MM-DD" → "DD/MM"
  return `${day.slice(8, 10)}/${day.slice(5, 7)}`;
}

export function EventAnalyticsPanel({ data }: { data: EventAnalytics }) {
  const kpis = [
    { label: "Receita", value: formatBRL(data.revenueCents), icon: TrendingUp },
    {
      label: "Vendidos",
      value: `${data.ticketsSold}/${data.capacity}`,
      icon: Ticket,
    },
    {
      label: "Ocupação",
      value: `${Math.round(data.occupancy * 100)}%`,
      icon: Gauge,
    },
    {
      label: "Ticket médio",
      value: data.avgTicketCents ? formatBRL(data.avgTicketCents) : "—",
      icon: Receipt,
    },
    {
      label: "Check-ins",
      value: `${data.checkedIn}/${data.ticketsSold}`,
      icon: QrCode,
    },
  ];

  const maxDay = Math.max(1, ...data.salesByDay.map((d) => d.tickets));

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-border bg-card p-4 shadow-card"
            >
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Icon className="size-3.5" />
                {k.label}
              </div>
              <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Ingressos por dia */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h3 className="text-sm font-semibold">Ingressos por dia</h3>
          {data.salesByDay.length === 0 ? (
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Sem vendas ainda.
            </p>
          ) : (
            <div className="mt-4 flex h-32 items-end gap-1.5">
              {data.salesByDay.map((d) => (
                <div
                  key={d.day}
                  className="flex flex-1 flex-col items-center justify-end gap-1"
                  title={`${dayLabel(d.day)}: ${d.tickets} ingresso(s) · ${formatBRL(d.revenueCents)}`}
                >
                  <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                    {d.tickets}
                  </span>
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-violet-600 to-fuchsia-500"
                    style={{ height: `${(d.tickets / maxDay) * 100}%` }}
                  />
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {dayLabel(d.day)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Por lote */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h3 className="text-sm font-semibold">Por lote</h3>
          {data.byLote.length === 0 ? (
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Nenhum lote cadastrado.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.byLote.map((l) => {
                const pct = l.total > 0 ? Math.round((l.sold / l.total) * 100) : 0;
                return (
                  <div key={l.name}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium">{l.name}</span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {l.sold}/{l.total} · {formatBRL(l.revenueCents)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
