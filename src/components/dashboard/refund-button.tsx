"use client";

import { useState, useTransition } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { refundOrder } from "@/app/(organizer)/dashboard/actions";

export function RefundButton({
  eventId,
  orderId,
}: {
  eventId: string;
  orderId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    if (
      !window.confirm(
        "Reembolsar este pedido? Os ingressos serão cancelados e o estoque reposto.",
      )
    )
      return;
    setError(null);
    startTransition(async () => {
      const res = await refundOrder(eventId, orderId);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <RotateCcw className="size-4" />
        )}
        Reembolsar
      </button>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
