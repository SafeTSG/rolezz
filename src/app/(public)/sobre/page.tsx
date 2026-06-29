import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Quote,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

export const metadata = {
  title: "Sobre nós — Rolezz",
  description:
    "A história da Rolezz: dois amigos de atlética que decidiram descomplicar a venda de ingressos para festas universitárias.",
};

const VALUES = [
  {
    icon: Users,
    title: "Feito por quem vive o rolê",
    desc: "A gente entende calourada, open bar e atlética porque já organizou (e dançou em) todas.",
  },
  {
    icon: Wallet,
    title: "Taxa justa",
    desc: "Sem comer a margem de quem produz. O organizador recebe o que é dele, com repasse automático.",
  },
  {
    icon: Sparkles,
    title: "Simples de verdade",
    desc: "Criar evento e vender em minutos. E o check-in na portaria sem aquela fila eterna.",
  },
];

const FOUNDERS = [
  {
    initial: "A",
    name: "Augustho Guimarães",
    role: "Cofundador · Produto & Código",
    line: "Cuidava do som e da planilha das festas. Hoje cuida do produto.",
  },
  {
    initial: "G",
    name: "Guilherme Antunes",
    role: "Cofundador · Operação & Comunidade",
    line: "Conhece cada atlética pelo nome — e cada fila que a gente quer acabar.",
  },
];

export default function SobrePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white">
        <div className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-fuchsia-400/25 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-violet-50 ring-1 ring-inset ring-white/20 backdrop-blur">
            <GraduationCap className="size-3.5" /> Nossa história
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            O Rolezz nasceu no corredor da faculdade
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg text-violet-100">
            Dois amigos, uma atlética e festas demais pra organizar no grito.
            Esse é o começo da gente.
          </p>
        </div>
      </section>

      {/* HISTÓRIA */}
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">Como tudo começou</h2>
        <div className="mt-5 space-y-5 leading-relaxed text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Augustho</span> e{" "}
            <span className="font-medium text-foreground">Guilherme</span> se
            conhecem desde pequenos — daquelas amizades de infância que atravessam
            a vida. Cada um seguiu seu rumo: Guilherme cursa Administração;
            Augustho cursava Matemática. Mas o que sempre juntou os dois foi o
            mesmo — organizar festa. Calourada, esquenta, open bar de fim de
            semestre: se tinha rolê, eles estavam na produção.
          </p>
          <p>
            O problema era sempre o mesmo:{" "}
            <span className="font-medium text-foreground">vender ingresso</span>.
            Lista no WhatsApp que sumia, dinheiro trocado na mão, print de Pix pra
            conferir um por um. E quando partiam pra uma plataforma grande, a taxa
            comia o lucro e nada era pensado pro universitário — lote de amiga,
            meia, controle de portaria… nada batia.
          </p>
        </div>

        <figure className="my-8 rounded-2xl border border-border bg-accent/40 p-6">
          <Quote className="size-7 text-primary" />
          <blockquote className="mt-3 text-pretty text-xl font-medium leading-snug">
            “E se a gente fizesse uma plataforma simples, barata e feita pra festa
            de faculdade?”
          </blockquote>
          <figcaption className="mt-3 text-sm text-muted-foreground">
            Rabiscado num guardanapo, depois de uma festa em que metade da galera
            ficou na fila porque a “lista oficial” tinha sumido.
          </figcaption>
        </figure>

        <p className="leading-relaxed text-muted-foreground">
          Em 2026, esse guardanapo virou código. O{" "}
          <span className="font-medium text-foreground">Rolezz</span> nasceu pra
          descomplicar a venda de ingressos pra quem faz a noite acontecer no meio
          universitário — da calourada à atlética, do sarau ao open bar.
        </p>
      </section>

      {/* FUNDADORES */}
      <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {FOUNDERS.map((f) => (
            <div
              key={f.name}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-xl font-bold text-primary-foreground">
                {f.initial}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{f.name}</p>
                <p className="text-sm text-primary">{f.role}</p>
                <p className="mt-1 text-sm text-muted-foreground">{f.line}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VALORES */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">No que a gente acredita</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {VALUES.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-3 font-semibold">{v.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-900 px-6 py-12 text-white sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Bora pro próximo rolê?</h2>
              <p className="mt-1 max-w-md text-violet-100">
                Descubra eventos perto de você — ou crie o seu e venda em minutos.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/eventos"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-medium text-slate-900 transition-transform hover:scale-[1.02]"
              >
                Explorar eventos <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 font-medium text-white transition-colors hover:bg-white/10"
              >
                Criar meu evento
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
