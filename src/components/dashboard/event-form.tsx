"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { CoverUpload } from "@/components/dashboard/cover-upload";
import type { FormState } from "@/types/forms";

type Defaults = Partial<{
  title: string;
  description: string;
  category: string;
  startsAt: string;
  endsAt: string;
  isOnline: boolean;
  venueName: string;
  address: string;
  city: string;
  state: string;
  coverImageUrl: string;
}>;

const field =
  "mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";
const labelCls = "text-sm font-medium";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </h3>
  );
}

export function EventForm({
  action,
  defaultValues = {},
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: Defaults;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [isOnline, setIsOnline] = useState(defaultValues.isOnline ?? false);

  return (
    <form action={formAction} className="space-y-6">
      {/* Informações básicas */}
      <div className="space-y-4">
        <SectionTitle>Informações básicas</SectionTitle>

        <div>
          <label className={labelCls} htmlFor="title">
            Título <span className="text-primary">*</span>
          </label>
          <input
            id="title"
            name="title"
            className={field}
            defaultValue={defaultValues.title}
            placeholder="Ex.: Calourada 2026 — Open Bar"
            required
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="category">
            Categoria
          </label>
          <select
            id="category"
            name="category"
            className={field}
            defaultValue={defaultValues.category ?? "show"}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
            <option value="outros">Outros</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="startsAt">
              Início <span className="text-primary">*</span>
            </label>
            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              className={field}
              defaultValue={defaultValues.startsAt}
              required
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="endsAt">
              Término{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (opcional)
              </span>
            </label>
            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              className={field}
              defaultValue={defaultValues.endsAt}
            />
          </div>
        </div>
      </div>

      {/* Local */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Local</SectionTitle>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isOnline"
              checked={isOnline}
              onChange={(e) => setIsOnline(e.target.checked)}
              className="size-4 rounded border-border accent-primary"
            />
            Evento online
          </label>
        </div>

        {isOnline ? (
          <p className="rounded-xl border border-dashed border-border bg-secondary/40 px-3.5 py-3 text-sm text-muted-foreground">
            Evento online — sem endereço físico. O link de acesso você combina com
            quem comprou o ingresso.
          </p>
        ) : (
          <>
            <div>
              <label className={labelCls} htmlFor="venueName">
                Local
              </label>
              <input
                id="venueName"
                name="venueName"
                className={field}
                defaultValue={defaultValues.venueName}
                placeholder="Casa de shows, quadra da atlética…"
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="address">
                Endereço
              </label>
              <input
                id="address"
                name="address"
                className={field}
                defaultValue={defaultValues.address}
                placeholder="Rua, número, bairro"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label className={labelCls} htmlFor="city">
                  Cidade
                </label>
                <input
                  id="city"
                  name="city"
                  className={field}
                  defaultValue={defaultValues.city}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="state">
                  UF
                </label>
                <input
                  id="state"
                  name="state"
                  maxLength={2}
                  className={field}
                  defaultValue={defaultValues.state}
                  placeholder="SP"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Aparência */}
      <div className="space-y-4">
        <SectionTitle>Aparência</SectionTitle>
        <div>
          <label className={labelCls}>Imagem de capa</label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Capriche numa imagem chamativa — proporção 16:9 fica melhor.
          </p>
          <div className="mt-2">
            <CoverUpload
              name="coverImageUrl"
              defaultUrl={defaultValues.coverImageUrl}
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
            placeholder="Line-up, atrações, regras de entrada, o que esperar…"
          />
        </div>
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
        {submitLabel}
      </button>
    </form>
  );
}
