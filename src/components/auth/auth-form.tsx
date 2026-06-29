"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { AuthState } from "@/types/auth";
import { PasswordInput } from "@/components/auth/password-input";

const inputClass =
  "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export function AuthForm({
  mode,
  action,
  forceOrganizer = false,
}: {
  mode: "login" | "signup";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  /** Cadastro de organizador: marca o papel sem expor checkbox (tela dedicada). */
  forceOrganizer?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="space-y-4">
      {isSignup && (
        <div>
          <label htmlFor="fullName" className="text-sm font-medium">
            Nome completo
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            className={inputClass}
            placeholder="Seu nome"
          />
        </div>
      )}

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
          className={inputClass}
          placeholder="voce@email.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium">
          Senha
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
        />
      </div>

      {isSignup && forceOrganizer && (
        <input type="hidden" name="isOrganizer" value="on" />
      )}

      {isSignup && (
        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            name="acceptTerms"
            required
            className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary"
          />
          <span className="text-muted-foreground">
            Li e aceito os{" "}
            <Link href="/termos" target="_blank" className="text-primary underline">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link
              href="/privacidade"
              target="_blank"
              className="text-primary underline"
            >
              Política de Privacidade
            </Link>
            .
          </span>
        </label>
      )}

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
        {isSignup ? "Criar conta" : "Entrar"}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? (
          <>
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Entrar
            </Link>
          </>
        ) : (
          <>
            Não tem conta?{" "}
            <Link href="/cadastro" className="font-medium text-primary hover:underline">
              Criar conta
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
