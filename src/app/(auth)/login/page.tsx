import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { login } from "../actions";

export const metadata = { title: "Entrar — Rolezz" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");
  const { erro } = await searchParams;

  return (
    <>
      <h1 className="text-xl font-bold">Entrar</h1>
      <p className="mt-1 text-sm text-muted-foreground">Bem-vindo de volta 👋</p>

      {erro === "confirmacao" && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          O link de confirmação é inválido ou expirou. Entre, ou reenvie o e-mail
          de confirmação.
        </p>
      )}

      <div className="mt-5">
        <AuthForm mode="login" action={login} />
      </div>

      <div className="mt-4 flex flex-col items-center gap-1 text-sm">
        <Link
          href="/recuperar-senha"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Esqueci minha senha
        </Link>
        <Link
          href="/reenviar-confirmacao"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Reenviar e-mail de confirmação
        </Link>
      </div>
    </>
  );
}
