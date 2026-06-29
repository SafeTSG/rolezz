import Link from "next/link";
import { EmailActionForm } from "@/components/auth/email-action-form";
import { resendConfirmation } from "../actions";

export const metadata = { title: "Reenviar confirmação — Rolezz" };

export default function ReenviarConfirmacaoPage() {
  return (
    <>
      <h1 className="text-xl font-bold">Reenviar confirmação</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Não recebeu o e-mail de confirmação? Reenviamos pra você.
      </p>
      <div className="mt-5">
        <EmailActionForm
          action={resendConfirmation}
          submitLabel="Reenviar e-mail"
        />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Voltar ao login
        </Link>
      </p>
    </>
  );
}
