import { RotateCcw } from "lucide-react";
import { getCurrentOrganizer, getRefundRequests } from "@/lib/queries/dashboard";
import { RefundRequestActions } from "@/components/dashboard/refund-request-actions";
import { formatBRL, formatEventDate } from "@/lib/format";

export const metadata = { title: "Reembolsos — Rolezz" };

export default async function ReembolsosPage() {
  const organizer = await getCurrentOrganizer();
  const requests = organizer ? await getRefundRequests(organizer.id) : [];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">
        Solicitações de reembolso
      </h1>
      <p className="mt-1 text-muted-foreground">
        Pedidos fora do prazo automático que aguardam a sua decisão.
      </p>

      {requests.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
          <div className="grid size-12 place-items-center rounded-full bg-secondary">
            <RotateCcw className="size-6" />
          </div>
          <p className="font-medium">Nenhuma solicitação pendente</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {requests.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{r.eventTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.buyerEmail} · {formatBRL(r.totalCents)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Solicitado em {formatEventDate(r.createdAt)}
                  </p>
                </div>
                <RefundRequestActions requestId={r.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
