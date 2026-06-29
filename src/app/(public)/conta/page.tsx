import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordForm } from "@/components/account/password-form";
import { DeleteAccountButton } from "@/components/account/delete-account-button";

export const metadata = { title: "Minha conta — Rolezz" };
export const dynamic = "force-dynamic";

export default async function ContaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = await getCurrentProfile();
  const isOrganizer = profile?.role === "organizer" || profile?.role === "admin";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight">Minha conta</h1>
      <p className="mt-1 text-muted-foreground">{user.email}</p>

      <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="font-semibold">Perfil</h2>
        <div className="mt-4">
          <ProfileForm defaultName={profile?.full_name ?? ""} />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="font-semibold">Senha</h2>
        <div className="mt-4">
          <PasswordForm />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="font-semibold text-destructive">Excluir conta</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isOrganizer
            ? "Contas de organizador envolvem eventos e repasses. Para excluir, fale com o suporte."
            : "Esta ação é permanente e remove seus dados de acesso. Seus pedidos podem ser mantidos de forma anonimizada por obrigação legal."}
        </p>
        <div className="mt-4">
          <DeleteAccountButton disabled={isOrganizer} />
        </div>
      </section>
    </div>
  );
}
