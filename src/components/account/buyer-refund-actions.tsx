"use client";

import { useState, useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import {
  cancelOrderRefund,
  requestRefund,
} from "@/app/(public)/meus-ingressos/actions";
import type { RefundEligibility } from "@/lib/refunds";

export function BuyerRefundActions({
  orderId,
  eligibility,
  requestStatus,
}: {
  orderId: string;
  eligibility: RefundEligibility;
  requestStatus: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (requestStatus === "pending") {
    return (
      <p className="text-xs font-medium text-primary">
        Reembolso solicitado — em análise pelo organizador.
      </p>
    );
  }
  if (done) {
    return <p className="text-xs font-medium text-green-700">{done}</p>;
  }
  if (eligibility === "none") {
    return (
      <p className="text-xs text-muted-foreground">
        Reembolso indisponível (faltam menos de 48h para o evento).
      </p>
    );
  }

  const isAuto = eligibility === "auto";

  function onClick() {
    const msg = isAuto
      ? "Cancelar este pedido e receber o reembolso? Os ingressos serão cancelados."
      : "Solicitar o reembolso deste pedido ao organizador?";
    if (!window.confirm(msg)) return;
    setError(null);
    startTransition(async () => {
      const res = isAuto
        ? await cancelOrderRefund(orderId)
        : await requestRefund(orderId);
      if (res?.error) setError(res.error);
      else if (res?.message) setDone(res.message);
    });
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RotateCcw className="size-3.5" />
        )}
        {isAuto ? "Cancelar e reembolsar" : "Solicitar reembolso"}
      </button>
      {requestStatus === "denied" && (
        <p className="mt-1 text-xs text-muted-foreground">
          Uma solicitação anterior foi recusada.
        </p>
      )}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
