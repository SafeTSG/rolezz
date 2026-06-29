import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getCurrentOrganizer,
  getEventOrders,
  getManageEvent,
} from "@/lib/queries/dashboard";
import { RefundButton } from "@/components/dashboard/refund-button";
import { ExportCsvButton } from "@/components/dashboard/export-csv-button";
import { formatBRL, formatEventDate } from "@/lib/format";

export const metadata = { title: "Vendas — Rolezz" };

export default async function VendasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organizer = await getCurrentOrganizer();
  if (!organizer) notFound();

  const event = await getManageEvent(id, organizer.id);
  if (!event) notFound();

  const orders = await getEventOrders(id);
  const paid = orders.filter((o) => o.status === "paid");
  const revenue = paid.reduce((s, o) => s + o.totalCents, 0);

  const safeTitle =
    event.title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "evento";

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/dashboard/eventos/${id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Voltar ao evento
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">Vendas</h1>
          <p className="mt-1 truncate text-muted-foreground">{event.title}</p>
        </div>
        <div className="mt-1">
          <ExportCsvButton orders={orders} filename={`vendas-${safeTitle}`} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">Pedidos pagos</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{paid.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">Receita</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">
            {formatBRL(revenue)}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Nenhuma venda ainda.
        </div>
      ) : (
        <div className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{o.buyerEmail}</p>
                <p className="text-sm text-muted-foreground">
                  {formatEventDate(o.createdAt)} · {o.ticketsCount} ingresso(s)
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold tabular-nums">{formatBRL(o.totalCents)}</p>
                {o.status === "refunded" ? (
                  <span className="text-xs font-medium text-muted-foreground">
                    Reembolsado
                  </span>
                ) : (
                  <div className="mt-1">
                    <RefundButton eventId={id} orderId={o.id} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
