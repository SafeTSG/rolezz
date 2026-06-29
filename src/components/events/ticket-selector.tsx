"use client";

import { useMemo, useState } from "react";
import { Loader2, Lock, Minus, Plus } from "lucide-react";
import { formatBRL, formatCPF, isValidCPF } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TicketTypeOption } from "@/types/event";
import type { PayMethod } from "@/lib/fees";

function isAvailable(t: TicketTypeOption): boolean {
  const now = Date.now();
  const closed = t.salesEndAt ? new Date(t.salesEndAt).getTime() < now : false;
  const notOpen = t.salesStartAt ? new Date(t.salesStartAt).getTime() > now : false;
  return t.remaining > 0 && t.status === "active" && !closed && !notOpen;
}

const LOW_STOCK = 10;

const inputClass =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

export function TicketSelector({
  slug,
  ticketTypes,
  feePix,
  feeCard,
  defaultName = "",
  defaultEmail = "",
}: {
  slug: string;
  ticketTypes: TicketTypeOption[];
  feePix: number;
  feeCard: number;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [method, setMethod] = useState<PayMethod>("pix");
  const [accepted, setAccepted] = useState(false);
  const [name, setName] = useState(defaultName);
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { subtotal, fee, total, totalQty } = useMemo(() => {
    const subtotal = ticketTypes.reduce(
      (sum, t) => sum + (qty[t.id] ?? 0) * t.priceCents,
      0,
    );
    const pct = method === "pix" ? feePix : feeCard;
    const fee = Math.round(subtotal * (pct / 100));
    const totalQty = Object.values(qty).reduce((a, b) => a + b, 0);
    return { subtotal, fee, total: subtotal + fee, totalQty };
  }, [qty, ticketTypes, method, feePix, feeCard]);

  function setQuantity(t: TicketTypeOption, value: number) {
    const max = Math.min(t.maxPerOrder, t.remaining);
    setQty((prev) => ({ ...prev, [t.id]: Math.max(0, Math.min(max, value)) }));
  }

  async function handleCheckout() {
    setError(null);
    if (totalQty === 0) {
      setError("Selecione ao menos 1 ingresso.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Informe seu nome completo.");
      return;
    }
    if (!isValidCPF(cpf)) {
      setError("CPF inválido.");
      return;
    }
    if (!email.trim()) {
      setError("Informe seu e-mail para receber os ingressos.");
      return;
    }
    if (!accepted) {
      setError("Aceite os Termos e a Política de Privacidade para continuar.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: name.trim(),
          cpf,
          email: email.trim(),
          method,
          items: Object.entries(qty)
            .filter(([, q]) => q > 0)
            .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Não foi possível iniciar o checkout.");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  if (ticketTypes.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground shadow-soft">
        Ingressos em breve.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="border-b border-border bg-secondary/30 px-5 py-3.5">
        <h2 className="font-semibold">Ingressos</h2>
      </div>

      <div className="space-y-2.5 p-5">
        {ticketTypes.map((t) => {
          const available = isAvailable(t);
          const current = qty[t.id] ?? 0;
          const max = Math.min(t.maxPerOrder, t.remaining);
          return (
            <div
              key={t.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors",
                current > 0 ? "border-primary/40 bg-accent/40" : "border-border",
              )}
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{t.name}</p>
                <p className="text-sm text-muted-foreground">
                  {t.priceCents === 0 ? "Gratuito" : formatBRL(t.priceCents)}
                </p>
                {!available && (
                  <p className="text-xs font-medium text-destructive">
                    {t.remaining === 0 ? "Esgotado" : "Vendas encerradas"}
                  </p>
                )}
                {available && t.remaining <= LOW_STOCK && (
                  <p className="text-xs font-medium text-amber-600">
                    🔥 Últimas {t.remaining}{" "}
                    {t.remaining === 1 ? "unidade" : "unidades"}!
                  </p>
                )}
              </div>

              {available && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Diminuir"
                    onClick={() => setQuantity(t, current - 1)}
                    disabled={current === 0}
                    className="flex size-8 items-center justify-center rounded-lg border border-border transition-colors hover:bg-secondary disabled:opacity-40"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold tabular-nums">
                    {current}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar"
                    onClick={() => setQuantity(t, current + 1)}
                    disabled={current >= max}
                    className="flex size-8 items-center justify-center rounded-lg border border-border transition-colors hover:bg-secondary disabled:opacity-40"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <div className="space-y-2 pt-2">
          <p className="text-sm font-medium">Seus dados</p>
          <input
            aria-label="Nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome completo"
            autoComplete="name"
            className={inputClass}
          />
          <input
            aria-label="CPF"
            inputMode="numeric"
            maxLength={14}
            value={cpf}
            onChange={(e) => setCpf(formatCPF(e.target.value))}
            placeholder="CPF"
            className={inputClass}
          />
          <input
            type="email"
            aria-label="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            autoComplete="email"
            className={inputClass}
          />
        </div>

        {/* Forma de pagamento — só quando há valor a pagar (Pix tem taxa menor) */}
        {totalQty > 0 && subtotal > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-sm font-medium">Forma de pagamento</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod("pix")}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  method === "pix"
                    ? "border-primary bg-accent ring-1 ring-primary"
                    : "border-border hover:bg-secondary",
                )}
              >
                <span className="block text-sm font-semibold">Pix</span>
                <span className="block text-xs text-muted-foreground">
                  taxa {feePix}% · menor
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMethod("card")}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  method === "card"
                    ? "border-primary bg-accent ring-1 ring-primary"
                    : "border-border hover:bg-secondary",
                )}
              >
                <span className="block text-sm font-semibold">Cartão</span>
                <span className="block text-xs text-muted-foreground">
                  taxa {feeCard}%
                </span>
              </button>
            </div>
          </div>
        )}

        {totalQty > 0 && (
          <div className="space-y-1.5 rounded-xl bg-secondary/40 p-3.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            {fee > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Taxa de serviço ({method === "pix" ? "Pix" : "cartão"})</span>
                <span>{formatBRL(fee)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-1.5 text-base font-semibold">
              <span>Total</span>
              <span>{formatBRL(total)}</span>
            </div>
            {subtotal > 0 && method === "card" && feePix < feeCard && (
              <p className="pt-0.5 text-xs text-primary">
                💡 No Pix a taxa cai para {feePix}%.
              </p>
            )}
          </div>
        )}

        {totalQty > 0 && (
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary"
            />
            <span>
              Li e aceito os{" "}
              <a href="/termos" target="_blank" className="text-primary underline">
                Termos de Uso
              </a>{" "}
              e a{" "}
              <a
                href="/privacidade"
                target="_blank"
                className="text-primary underline"
              >
                Política de Privacidade
              </a>
              .
            </span>
          </label>
        )}

        {error && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading || totalQty === 0}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99]",
            (loading || totalQty === 0) && "cursor-not-allowed opacity-50 hover:bg-primary",
          )}
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          {total === 0 && totalQty > 0 ? "Garantir ingresso grátis" : "Finalizar compra"}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Lock className="size-3" />
          Pagamento seguro, processado pela Stripe.
        </p>
      </div>
    </div>
  );
}
