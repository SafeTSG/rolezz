import { redirect } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { OrganizerForm } from "@/components/auth/organizer-form";
import { getCurrentProfile } from "@/lib/auth";
import { FEE_PERCENT } from "@/lib/fees";
import { becomeOrganizer, signupOrganizer } from "../../actions";

export const metadata = { title: "Criar conta de produtor — Rolezz" };

const badge =
  "inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground";

export default async function CadastroOrganizadorPage() {
  const profile = await getCurrentProfile();

  // Já é produtor → vai direto pro painel.
  if (profile && (profile.role === "organizer" || profile.role === "admin")) {
    redirect("/dashboard");
  }

  // Cliente logado: ativa a conta de produtor coletando os dados PF/PJ.
  if (profile) {
    const firstName = (profile.full_name ?? "").split(" ")[0] || "você";
    return (
      <>
        <span className={badge}>
          <Sparkles className="size-3.5" /> Para produtores
        </span>
        <h1 className="mt-3 text-xl font-bold">Virar produtor</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Você já está logado como{" "}
          <span className="font-medium text-foreground">{firstName}</span>.
          Complete os dados abaixo pra ativar sua conta de produtor.
        </p>
        <div className="mt-5">
          <OrganizerForm mode="upgrade" action={becomeOrganizer} />
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href="/" className="font-medium text-primary hover:underline">
            Agora não
          </Link>
        </p>
      </>
    );
  }

  // Visitante não logado → cadastro completo de produtor.
  return (
    <>
      <span className={badge}>
        <Sparkles className="size-3.5" /> Para produtores
      </span>
      <h1 className="mt-3 text-xl font-bold">Criar conta de produtor</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Anuncie seu rolê e venda ingressos — a partir de {FEE_PERCENT.pix}% no Pix,
        com repasse automático.
      </p>
      <div className="mt-5">
        <OrganizerForm mode="signup" action={signupOrganizer} />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Só quer comprar ingressos?{" "}
        <Link href="/cadastro" className="font-medium text-primary hover:underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}
