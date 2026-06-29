"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/use-favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  eventId,
  variant = "overlay",
}: {
  eventId: string;
  variant?: "overlay" | "inline";
}) {
  const { isFavorite, toggle, ready } = useFavorites();
  const active = ready && isFavorite(eventId);

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggle(eventId);
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={active ? "Remover dos favoritos" : "Salvar nos favoritos"}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors",
          active
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-border bg-card text-foreground hover:bg-secondary",
        )}
      >
        <Heart className={cn("size-4", active && "fill-current")} />
        {active ? "Salvo" : "Salvar"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? "Remover dos favoritos" : "Salvar nos favoritos"}
      className={cn(
        "absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-all hover:scale-110",
        active && "text-rose-500",
      )}
    >
      <Heart className={cn("size-[18px] transition-transform", active && "fill-current")} />
    </button>
  );
}
