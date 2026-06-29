"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, Ticket, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function EventFilters({ cities }: { cities: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const currentQ = params.get("q") ?? "";
  const currentCategory = params.get("category") ?? "";
  const currentCity = params.get("city") ?? "";
  const currentSort = params.get("sort") ?? "";
  const currentWhen = params.get("when") ?? "";
  const currentFree = params.get("free") === "1";
  const hasFilters = Boolean(
    currentQ ||
      currentCategory ||
      currentCity ||
      currentSort ||
      currentWhen ||
      currentFree,
  );

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (!value) sp.delete(key);
      else sp.set(key, value);
    }
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function onSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get("q");
    update({ q: (value as string)?.trim() || null });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSearchSubmit} className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          key={currentQ}
          name="q"
          defaultValue={currentQ}
          placeholder="Buscar eventos pelo nome…"
          className="w-full rounded-xl border border-input bg-card py-3 pl-11 pr-4 shadow-card outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => {
          const active = currentCategory === c.value;
          const Icon = c.icon;
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => update({ category: active ? null : c.value })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {c.label}
            </button>
          );
        })}

        {cities.length > 0 && (
          <select
            value={currentCity}
            onChange={(e) => update({ city: e.target.value || null })}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
          >
            <option value="">Todas as cidades</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        <select
          value={currentWhen}
          onChange={(e) => update({ when: e.target.value || null })}
          className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
          aria-label="Quando"
        >
          <option value="">Qualquer data</option>
          <option value="today">Hoje</option>
          <option value="weekend">Fim de semana</option>
          <option value="month">Este mês</option>
        </select>

        <button
          type="button"
          onClick={() => update({ free: currentFree ? null : "1" })}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
            currentFree
              ? "border-primary bg-primary text-primary-foreground shadow-sm"
              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          <Ticket className="size-4" />
          Grátis
        </button>

        <select
          value={currentSort}
          onChange={(e) => update({ sort: e.target.value || null })}
          className="ml-auto rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
          aria-label="Ordenar"
        >
          <option value="">Mais próximos</option>
          <option value="price">Menor preço</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => router.push(pathname)}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-4" />
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
