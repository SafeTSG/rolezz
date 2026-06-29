import Link from "next/link";
import { ArrowRight, Flame, Search, Sparkles, Ticket } from "lucide-react";
import { getPublishedEvents, getTrendingEvents } from "@/lib/queries/events";
import { EventSection } from "@/components/events/event-section";
import { RecentlyViewed } from "@/components/events/recently-viewed";
import { CATEGORIES } from "@/lib/categories";

export default async function HomePage() {
  const [events, trending] = await Promise.all([
    getPublishedEvents(),
    getTrendingEvents(4),
  ]);
  const trendingIds = new Set(trending.map((e) => e.id));
  const upcoming = events.filter((e) => !trendingIds.has(e.id)).slice(0, 8);
  const free = events.filter((e) => e.minPriceCents === 0).slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white">
        <div className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-fuchsia-400/25 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8 sm:py-28">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-violet-50 ring-1 ring-inset ring-white/20 backdrop-blur">
            <Sparkles className="size-3.5" /> Descubra o que está rolando perto de você
          </span>

          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Todo rolê começa aqui
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg text-violet-100">
            Shows, festas, experiências regionais e muito mais. Garanta seu
            ingresso em segundos.
          </p>

          <form
            action="/eventos"
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl bg-background/95 p-2 shadow-pop ring-1 ring-white/20"
          >
            <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
            <input
              name="q"
              placeholder="Buscar por evento…"
              className="min-w-0 flex-1 bg-transparent py-2 text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button className="shrink-0 rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
              Buscar
            </button>
          </form>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.value}
                href={`/eventos?category=${c.value}`}
                className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
              >
                <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                {c.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* DESCOBERTA */}
      {events.length === 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Nenhum evento publicado ainda. Rode{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-sm">
              npm run seed
            </code>{" "}
            para popular dados de teste.
          </div>
        </section>
      ) : (
        <>
          <RecentlyViewed />
          <EventSection
            title="Em alta"
            icon={<Flame className="size-6 text-rose-500" />}
            events={trending}
          />
          <EventSection
            title="Próximos eventos"
            events={upcoming}
            viewAllHref="/eventos"
          />
          <EventSection
            title="Bom, bonito e de graça"
            icon={<Ticket className="size-6 text-emerald-500" />}
            events={free}
            viewAllHref="/eventos?free=1"
          />
        </>
      )}

      {/* CTA ORGANIZADOR */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-900 px-6 py-12 text-white sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Você é produtor de eventos?
              </h2>
              <p className="mt-1 max-w-md text-violet-100">
                Crie seu evento, venda ingressos e acompanhe tudo em tempo real.
              </p>
            </div>
            <Link
              href="/produtores"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 font-medium text-slate-900 shadow-sm transition-transform hover:scale-[1.02]"
            >
              Anunciar meu evento <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
