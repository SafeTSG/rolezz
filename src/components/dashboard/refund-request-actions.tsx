"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, X } from "lucide-react";
import {
  approveRefundRequest,
  denyRefundRequest,
} from "@/app/(organizer)/dashboard/actions";
import type { FormState } from "@/types/forms";

export function RefundRequestActions({ requestId }: { requestId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(
    action: (id: string) => Promise<FormState>,
    confirmMsg: string,
  ) {
    if (!window.confirm(confirmMsg)) return;
    setError(null);
    startTransition(async () => {
      const res = await action(requestId);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="shrink-0 text-right">
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(approveRefundRequest, "Aprovar e reembolsar este pedido?")
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}
          Aprovar
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(denyRefundRequest, "Recusar esta solicitação?")}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-50"
        >
          <X className="size-4" /> Recusar
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
