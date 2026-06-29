import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = { title: "Nova senha — Rolezz" };

export default async function RedefinirSenhaPage() {
  // Só acessível com a sessão de recuperação (criada pelo link do e-mail).
  if (!(await getCurrentUser())) redirect("/recuperar-senha");

  return (
    <>
      <h1 className="text-xl font-bold">Criar nova senha</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Defina a sua nova senha abaixo.
      </p>
      <div className="mt-5">
        <ResetPasswordForm />
      </div>
    </>
  );
}
