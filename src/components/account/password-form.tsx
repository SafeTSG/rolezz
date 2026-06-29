"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePassword } from "@/app/(public)/conta/actions";
import { PasswordInput } from "@/components/auth/password-input";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, null);

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="new-password" className="text-sm font-medium">
          Nova senha
        </label>
        <PasswordInput
          id="new-password"
          name="password"
          autoComplete="new-password"
          required
          minLength={6}
        />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.message && <p className="text-sm text-green-700">{state.message}</p>}
      <button
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Alterar senha
      </button>
    </form>
  );
}
