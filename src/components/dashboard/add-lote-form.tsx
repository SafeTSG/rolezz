"use client";

import { useActionState } from "react";
import { Loader2, Plus } from "lucide-react";
import type { FormState } from "@/types/forms";

const field =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export function AddLoteForm({
  action,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="text-xs text-muted-foreground" htmlFor="lote-name">
            Nome do lote
          </label>
          <input
            id="lote-name"
            name="name"
            className={field}
            placeholder="1º Lote - Pista"
            required
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground" htmlFor="lote-price">
            Preço (R$)
          </label>
          <input
            id="lote-price"
            name="price"
            inputMode="decimal"
            className={field}
            placeholder="80,00"
            required
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground" htmlFor="lote-qty">
            Quantidade
          </label>
          <input
            id="lote-qty"
            name="quantity"
            type="number"
            min={1}
            className={field}
            placeholder="200"
            required
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground" htmlFor="lote-max">
            Máx/pedido
          </label>
          <input
            id="lote-max"
            name="maxPerOrder"
            type="number"
            min={1}
            defaultValue={6}
            className={field}
          />
        </div>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Plus className="size-4" />
        )}
        Adicionar lote
      </button>
    </form>
  );
}
