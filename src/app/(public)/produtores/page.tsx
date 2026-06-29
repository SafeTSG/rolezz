import Link from "next/link";
import {
  ArrowRight,
  Check,
  Globe,
  Percent,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { FEE_PERCENT, MARKET_FEE_PERCENT } from "@/lib/fees";
import { FeeCalculator } from "@/components/produtores/fee-calculator";

const FEE_PIX = FEE_PERCENT.pix;
const FEE_CARD = FEE_PERCENT.card;

export const metadata = {
  title: "Para produtores — Rolezz",
  description:
    "Anuncie seu evento e venda ingressos com taxa justa, repasse automático e check-in sem fila. Feito pra festa universitária, atlética e o rolê que você produz.",
};

const BENEFITS = [
  {
    icon: Percent,
    title: "Taxa justa e transparente",
    desc: `A partir de ${FEE_PIX}% no Pix. Sem mensalidade, sem setup, sem pegadinha.`,
  },
  {
    icon: Wallet,
    title: "Repasse automático",
    desc: "O dinheiro cai direto na sua conta via Stripe — você não precisa pedir saque.",
  },
  {
    icon: QrCode,
    title: "Check-in sem fila",
    desc: "Valide os ingressos na portaria pela câmera do celular. Acabou a lista de papel.",
  },
  {
    icon: Rocket,
    title: "Crie em minutos",
    desc: "Monte o evento, configure os lotes e comece a vender no mesmo dia.",
  },
  {
    icon: Globe,
    title: "Sua página pública",
    desc: "Cada produtora ganha uma página com todos os seus eventos pra divulgar.",
  },
  {
    icon: ShieldCheck,
    title: "Feito por quem vive o rolê",
    desc: "Calourada, atlética, open bar — a gente entende o seu público.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Crie seu evento",
    desc: "Capa, data, local e lotes de ingresso (inteira, meia, lote de amiga…).",
  },
  {
    n: "2",
    title: "Compartilhe e venda",
    desc: "Divulgue o link — o pessoal compra em segundos e recebe o QR por e-mail.",
  },
  {
    n: "3",
    title: "Receba e faça o check-in",
    desc: "O repasse é automático e, no dia, você valida na portaria pela câmera.",
  },
];

const FAQ = [
  {
    q: "Quanto custa pra anunciar?",
    a: `Nada pra começar. No Pix são só ${FEE_PIX}% por ingresso (cartão ${FEE_CARD}%) — sem mensalidade nem taxa de setup.`,
  },
  {
    q: "Como recebo o dinheiro?",
    a: "Você conecta sua conta no onboarding (Stripe) e o repasse cai automaticamente na sua conta bancária, na agenda da Stripe. Não precisa pedir saque.",
  },
  {
    q: "Como funciona o check-in?",
    a: "Cada ingresso tem um QR único. No dia, abra o evento no painel → Check-in e valide pela câmera do celular (ou pela busca manual).",
  },
  {
    q: "Dá pra ter meia-entrada e vários lotes?",
    a: "Sim — você cria quantos lotes quiser, com preços e quantidades diferentes (inteira, meia, lote promocional, etc.).",
  },
  {
    q: "Evento gratuito paga taxa?",
    a: "Não. Ingressos gratuitos não têm taxa — use à vontade pra calourada e listas.",
  },
];

export default function ProdutoresPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white">
        <div className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-fuchsia-400/25 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-violet-50 ring-1 ring-inset ring-white/20 backdrop-blur">
            <Sparkles className="size-3.5" /> Para produtores
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Anuncie seu rolê e venda ingressos sem complicação
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-lg text-violet-100">
            Taxa justa, repasse automático e check-in sem fila. Feito pra festa
            universitária, atlética e todo evento que você produz.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/cadastro/organizador"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-medium text-slate-900 shadow-sm transition-transform hover:scale-[1.02]"
            >
              Criar conta de produtor <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-medium text-white transition-colors hover:bg-white/10"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </section>

      {/* BENEFÍCIOS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Por que anunciar no Rolezz
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-soft"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-3 font-semibold">{b.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Como funciona
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-xl font-bold text-white shadow-soft">
                  {s.n}
                </span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PREÇO */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-8 text-center text-white">
            <p className="text-sm font-medium text-violet-100">
              Comece de graça. Pague só quando vender.
            </p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{FEE_PIX}%</p>
            <p className="mt-1 text-sm text-violet-100">
              por ingresso no Pix · {FEE_CARD}% no cartão
            </p>
          </div>
          <ul className="space-y-3 p-8">
            {[
              "Sem mensalidade e sem taxa de setup",
              "Ingressos gratuitos não pagam nada",
              "Repasse automático pra sua conta",
              "Página pública e check-in inclusos",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                  <Check className="size-3.5" />
                </span>
                {item}
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/cadastro/organizador"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99]"
              >
                Criar minha conta de produtor <ArrowRight className="size-4" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* CALCULADORA */}
      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">Faça as contas</h2>
        <p className="mt-1 text-muted-foreground">
          Arraste o preço e veja quanto você recebe e quanto seu público paga.
        </p>
        <div className="mt-6">
          <FeeCalculator
            feePix={FEE_PIX}
            feeCard={FEE_CARD}
            marketPercent={MARKET_FEE_PERCENT}
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight">Perguntas frequentes</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {f.q}
                <span className="ml-4 text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-900 px-6 py-12 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Pronto pra lotar seu próximo rolê?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-violet-100">
              Crie sua conta e publique seu primeiro evento ainda hoje.
            </p>
            <Link
              href="/cadastro/organizador"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-medium text-slate-900 shadow-sm transition-transform hover:scale-[1.02]"
            >
              Começar agora <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
