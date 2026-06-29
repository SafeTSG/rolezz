"use client";

import { useState } from "react";
import { Zap } from "lucide-react";
import { formatBRL } from "@/lib/format";

export function FeeCalculator({
  feePix,
  feeCard,
  marketPercent,
}: {
  feePix: number;
  feeCard: number;
  marketPercent: number;
}) {
  const [price, setPrice] = useState(40);
  const cents = Math.round(price * 100);

  const pixFee = Math.round((cents * feePix) / 100);
  const cardFee = Math.round((cents * feeCard) / 100);
  const marketFee = Math.round((cents * marketPercent) / 100);
  const saving = marketFee - pixFee;

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      <div className="p-6 sm:p-8">
        <label
          htmlFor="fee-price"
          className="flex items-center justify-between text-sm font-medium"
        >
          Preço do ingresso
          <span className="text-lg font-bold tabular-nums text-primary">
            {formatBRL(cents)}
          </span>
        </label>
        <input
          id="fee-price"
          type="range"
          min={5}
          max={300}
          step={5}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="mt-3 w-full accent-primary"
        />

        {/* Destaque: o organizador recebe 100% */}
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-5 text-white">
          <p className="text-sm text-violet-100">Você recebe</p>
          <p className="text-3xl font-bold tracking-tight">{formatBRL(cents)}</p>
          <p className="mt-0.5 text-sm text-violet-100">
            100% do valor — a taxa é paga pelo comprador.
          </p>
        </div>

        {/* Taxa do comprador, por método */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-primary/30 bg-accent p-4">
            <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
              <Zap className="size-4" /> Pix
            </div>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {formatBRL(pixFee)}
            </p>
            <p className="text-xs text-muted-foreground">
              taxa de {feePix}% · a menor
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-sm font-medium">Cartão</div>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {formatBRL(cardFee)}
            </p>
            <p className="text-xs text-muted-foreground">taxa de {feeCard}%</p>
          </div>
        </div>

        {saving > 0 && (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            No mercado (~{marketPercent}%) seu público pagaria{" "}
            <span className="font-medium text-foreground">
              {formatBRL(marketFee)}
            </span>{" "}
            — no Pix do Rolezz, <span className="font-semibold text-primary">
              {formatBRL(saving)} a menos
            </span>
            .
          </p>
        )}
      </div>
    </div>
  );
}
