import Link from "next/link";
import QRCode from "qrcode";
import { Ticket } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/queries/account";
import { formatBRL, formatEventDate } from "@/lib/format";
import { refundEligibility } from "@/lib/refunds";
import { BuyerRefundActions } from "@/components/account/buyer-refund-actions";

export const metadata = { title: "Meus ingressos — Rolezz" };
export const dynamic = "force-dynamic";

function TicketStatus({ status }: { status: string }) {
  if (status === "used")
    return (
      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
        Utilizado
      </span>
    );
  if (status === "cancelled")
    return (
      <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
        Cancelado
      </span>
    );
  return (
    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
      Válido
    </span>
  );
}

export default async function MeusIngressosPage() {
  await requireUser();
  const orders = await getMyOrders();

  const qrMap: Record<string, string> = {};
  await Promise.all(
    orders
      .flatMap((o) => o.tickets)
      .map(async (t) => {
        qrMap[t.id] = await QRCode.toDataURL(t.qrCode, { width: 160, margin: 1 });
      }),
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">Meus ingressos</h1>
      <p className="mt-1.5 text-muted-foreground">
        Seus ingressos comprados, com o QR para a entrada.
      </p>

      {orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <div className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Ticket className="size-6" />
          </div>
          <p className="font-medium">Você ainda não tem ingressos</p>
          <Link
            href="/eventos"
            className="text-sm font-medium text-primary hover:underline"
          >
            Explorar eventos
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border bg-secondary/30 p-5">
                <div className="min-w-0">
                  <h2 className="font-semibold">{order.event?.title ?? "Evento"}</h2>
                  {order.event && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {formatEventDate(order.event.startsAt)}
                      {order.event.city ? ` · ${order.event.city}` : ""}
                    </p>
                  )}
                </div>
                {order.status === "refunded" && (
                  <span className="shrink-0 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                    Reembolsado
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                {order.tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 rounded-xl border border-border p-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrMap[t.id]}
                      alt="QR do ingresso"
                      width={72}
                      height={72}
                      className="shrink-0 rounded-lg ring-1 ring-border"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {t.ticketName ?? "Ingresso"}
                        </p>
                        <TicketStatus status={t.status} />
                      </div>
                      {t.attendeeName && (
                        <p className="truncate text-xs text-muted-foreground">
                          {t.attendeeName}
                          {t.document ? ` · ${t.document}` : ""}
                        </p>
                      )}
                      <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                        {t.qrCode}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {order.status === "paid" && order.event && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
                  <span className="text-xs text-muted-foreground">
                    Total:{" "}
                    <span className="font-medium text-foreground">
                      {formatBRL(order.totalCents)}
                    </span>
                  </span>
                  <BuyerRefundActions
                    orderId={order.id}
                    eligibility={refundEligibility({
                      createdAt: order.createdAt,
                      eventStartsAt: order.event.startsAt,
                    })}
                    requestStatus={order.refundRequestStatus}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
