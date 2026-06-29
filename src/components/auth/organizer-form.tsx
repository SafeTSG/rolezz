"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Building2, Loader2, User } from "lucide-react";
import type { AuthState } from "@/types/auth";
import { PasswordInput } from "@/components/auth/password-input";
import { formatCNPJ, formatCPF, formatPhone } from "@/lib/format";
import { cn } from "@/lib/utils";

const inputClass =
  "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

/**
 * Cadastro de anunciante (PF/PJ). Em `signup` coleta também conta (nome/e-mail/senha);
 * em `upgrade` (cliente logado virando produtor) coleta só os dados da produtora.
 */
export function OrganizerForm({
  mode,
  action,
}: {
  mode: "signup" | "upgrade";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [personType, setPersonType] = useState<"pf" | "pj">("pf");
  const [doc, setDoc] = useState("");
  const [phone, setPhone] = useState("");
  const isPj = personType === "pj";

  function changeType(t: "pf" | "pj") {
    setPersonType(t);
    setDoc(""); // troca a máscara
  }

  return (
    <form action={formAction} className="space-y-4">
      {mode === "signup" && (
        <>
          <div>
            <label htmlFor="fullName" className="text-sm font-medium">
              Seu nome completo
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className={inputClass}
              placeholder="Nome do responsável"
            />
          </div>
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
              autoComplete="new-password"
              required
            />
          </div>
        </>
      )}

      <div>
        <span className="text-sm font-medium">Tipo de cadastro</span>
        <input type="hidden" name="personType" value={personType} />
        <div className="mt-1 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => changeType("pf")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors",
              !isPj
                ? "border-primary bg-accent ring-1 ring-primary"
                : "border-border hover:bg-secondary",
            )}
          >
            <User className="size-4" /> Pessoa Física
          </button>
          <button
            type="button"
            onClick={() => changeType("pj")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors",
              isPj
                ? "border-primary bg-accent ring-1 ring-primary"
                : "border-border hover:bg-secondary",
            )}
          >
            <Building2 className="size-4" /> Empresa
          </button>
        </div>
      </div>

      {isPj && (
        <div>
          <label htmlFor="legalName" className="text-sm font-medium">
            Razão social
          </label>
          <input
            id="legalName"
            name="legalName"
            type="text"
            required
            className={inputClass}
            placeholder="Nome jurídico da empresa"
          />
        </div>
      )}

      <div>
        <label htmlFor="document" className="text-sm font-medium">
          {isPj ? "CNPJ" : "CPF"}
        </label>
        <input
          id="document"
          name="document"
          inputMode="numeric"
          required
          value={doc}
          onChange={(e) =>
            setDoc(isPj ? formatCNPJ(e.target.value) : formatCPF(e.target.value))
          }
          className={inputClass}
          placeholder={isPj ? "00.000.000/0000-00" : "000.000.000-00"}
        />
      </div>

      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Nome da produtora
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className={inputClass}
          placeholder="Como aparece pro público"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          É o nome que o público vê nos seus eventos.
        </p>
      </div>

      <div>
        <label htmlFor="phone" className="text-sm font-medium">
          Telefone / WhatsApp
        </label>
        <input
          id="phone"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          className={inputClass}
          placeholder="(00) 00000-0000"
        />
      </div>

      {mode === "signup" && (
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
        {mode === "signup" ? "Criar conta de produtor" : "Ativar conta de produtor"}
      </button>
    </form>
  );
}
