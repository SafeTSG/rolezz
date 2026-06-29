import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { signup } from "../actions";

export const metadata = { title: "Criar conta — Rolezz" };

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");
  // Organizador agora tem tela própria; mantém o link antigo funcionando.
  const { tipo } = await searchParams;
  if (tipo === "produtor") redirect("/cadastro/organizador");

  return (
    <>
      <h1 className="text-xl font-bold">Criar conta</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Leva menos de um minuto.
      </p>
      <div className="mt-5">
        <AuthForm mode="signup" action={signup} />
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Quer vender ingressos?{" "}
        <Link
          href="/cadastro/organizador"
          className="font-medium text-primary hover:underline"
        >
          Criar conta de produtor
        </Link>
      </p>
    </>
  );
}
