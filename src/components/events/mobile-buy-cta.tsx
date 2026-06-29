"use client";

import { useEffect, useState } from "react";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Barra fixa de compra exibida só no mobile (lg:hidden).
 * Aparece quando o seletor de ingressos (#ingressos) está fora da tela e
 * desliza para fora quando ele entra em vista — assim não cobre o rodapé.
 */
export function MobileBuyCta({
  minPriceCents,
  soldOut,
}: {
  minPriceCents: number | null;
  soldOut: boolean;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("ingressos");
    if (!target) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { rootMargin: "0px 0px -30% 0px" },
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, []);

  function scrollToTickets() {
    document
      .getElementById("ingressos")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const disabled = soldOut || minPriceCents === null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 shadow-pop backdrop-blur transition-transform duration-300 lg:hidden",
        visible ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          {soldOut ? (
            <p className="text-sm font-semibold text-destructive">Esgotado</p>
          ) : minPriceCents !== null ? (
            <>
              <p className="text-[11px] leading-none text-muted-foreground">
                A partir de
              </p>
              <p className="text-base font-bold leading-tight">
                {minPriceCents === 0 ? "Gratuito" : formatBRL(minPriceCents)}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Ingressos em breve</p>
          )}
        </div>
        <button
          type="button"
          onClick={scrollToTickets}
          disabled={disabled}
          className="shrink-0 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {soldOut ? "Indisponível" : "Comprar"}
        </button>
      </div>
    </div>
  );
}
