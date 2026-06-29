import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, CreditCard } from "lucide-react";
import { getCurrentOrganizer } from "@/lib/queries/dashboard";
import { getConnectStatus } from "@/lib/connect";
import { isStripeConfigured } from "@/lib/stripe";
import { startConnectOnboarding } from "./actions";

export const metadata = { title: "Pagamentos — Rolezz" };

function ConnectButton({ label }: { label: string }) {
  return (
    <form action={startConnectOnboarding} className="mt-4">
      <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.99]">
        <CreditCard className="size-4" />
        {label}
      </button>
    </form>
  );
}

export default async function PagamentosPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; conectado?: string }>;
}) {
  const { erro } = await searchParams;
  const organizer = await getCurrentOrganizer();
  if (!organizer) notFound();

  const status = isStripeConfigured ? await getConnectStatus(organizer.id) : null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">Pagamentos</h1>
      <p className="mt-1 text-muted-foreground">
        Conecte sua conta para receber os repasses das vendas via Stripe.
      </p>

      {erro === "conexao" && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm">
          <AlertTriangle className="size-5 shrink-0 text-destructive" />
          <p className="text-destructive">
            Não foi possível iniciar a conexão com a Stripe agora. Tente novamente
            em instantes — se o problema persistir, fale com o suporte.
          </p>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
        {!isStripeConfigured ? (
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <p className="font-medium">Stripe não configurado</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Defina <code className="rounded bg-muted px-1.5 py-0.5">STRIPE_SECRET_KEY</code>{" "}
                no <code className="rounded bg-muted px-1.5 py-0.5">.env.local</code> para
                habilitar o Stripe Connect.
              </p>
            </div>
          </div>
        ) : status?.chargesEnabled ? (
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-100 text-green-600">
              <CheckCircle2 className="size-5" />
            </span>
            <div>
              <p className="font-medium">Conta conectada e pronta para receber</p>
              <p className="mt-1 text-sm text-muted-foreground">
                As vendas dos seus eventos serão repassadas automaticamente, já com a
                taxa da plataforma descontada no split.
              </p>
            </div>
          </div>
        ) : status?.hasAccount ? (
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <p className="font-medium">Onboarding pendente</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Falta concluir a verificação de identidade e os dados bancários na
                Stripe.
              </p>
              <ConnectButton label="Continuar onboarding" />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-primary">
              <CreditCard className="size-5" />
            </span>
            <div>
              <p className="font-medium">Você ainda não conectou uma conta</p>
              {status?.isSeed && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Esta produtora usa uma conta de demonstração do seed. Conecte uma
                  conta real para receber de verdade.
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                Leva poucos minutos — a Stripe cuida da verificação e dos dados
                bancários.
              </p>
              <ConnectButton label="Conectar conta Stripe" />
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Usamos Stripe Connect (Express) com cobrança via destination charge: o
        comprador paga na plataforma e o líquido é transferido para a sua conta.
      </p>
    </div>
  );
}
