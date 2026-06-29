"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { AuthState } from "@/types/auth";

export function EmailActionForm({
  action,
  submitLabel,
  placeholder = "voce@email.com",
}: {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
  placeholder?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="text-sm font-medium">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={placeholder}
          className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p className="rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99] disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
