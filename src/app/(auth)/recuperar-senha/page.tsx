import Link from "next/link";
import { EmailActionForm } from "@/components/auth/email-action-form";
import { requestPasswordReset } from "../actions";

export const metadata = { title: "Recuperar senha — Rolezz" };

export default function RecuperarSenhaPage() {
  return (
    <>
      <h1 className="text-xl font-bold">Recuperar senha</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enviaremos um link para você criar uma nova senha.
      </p>
      <div className="mt-5">
        <EmailActionForm action={requestPasswordReset} submitLabel="Enviar link" />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Lembrou?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
