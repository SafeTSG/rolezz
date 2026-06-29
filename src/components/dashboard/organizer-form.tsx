"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { CoverUpload } from "@/components/dashboard/cover-upload";
import { updateOrganizer } from "@/app/(organizer)/dashboard/actions";
import type { FormState } from "@/types/forms";

const field =
  "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";
const labelCls = "text-sm font-medium";

export function OrganizerForm({
  defaultValues,
}: {
  defaultValues: { name: string; description: string; logoUrl: string };
}) {
  const [state, formAction, pending] = useActionState(updateOrganizer, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className={labelCls} htmlFor="name">
          Nome da produtora
        </label>
        <input
          id="name"
          name="name"
          className={field}
          defaultValue={defaultValues.name}
          required
        />
      </div>

      <div>
        <label className={labelCls}>Logo</label>
        <div className="mt-1 max-w-[180px]">
          <CoverUpload
            name="logoUrl"
            aspect="square"
            defaultUrl={defaultValues.logoUrl}
          />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="description">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className={field}
          defaultValue={defaultValues.description}
          placeholder="Conte quem é a produtora…"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p className="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99] disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Salvar alterações
      </button>
    </form>
  );
}
