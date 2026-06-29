import Link from "next/link";
import { LayoutDashboard, Ticket } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

const navLink =
  "rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

export async function SiteHeader() {
  const profile = await getCurrentProfile();
  const isOrganizer = profile?.role === "organizer" || profile?.role === "admin";
  const firstName = (profile?.full_name ?? "").split(" ")[0];

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Esquerda: logo */}
        <div className="flex flex-1 items-center">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-sm transition-transform group-hover:scale-105">
              <Ticket className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">Rolezz</span>
          </Link>
        </div>

        {/* Centro: navegação (desktop) */}
        <nav className="hidden items-center gap-1 sm:flex">
          <Link href="/eventos" className={navLink}>
            Eventos
          </Link>
          <Link href="/favoritos" className={navLink}>
            Favoritos
          </Link>
          <Link href="/sobre" className={navLink}>
            Sobre
          </Link>
          {!isOrganizer && (
            <Link href="/produtores" className={navLink}>
              Produtores
            </Link>
          )}
          {isOrganizer && (
            <Link href="/dashboard" className={`${navLink} inline-flex items-center gap-1.5`}>
              <LayoutDashboard className="size-4" />
              Painel
            </Link>
          )}
          {profile && (
            <Link href="/meus-ingressos" className={navLink}>
              Meus ingressos
            </Link>
          )}
        </nav>

        {/* Direita: ações */}
        <div className="flex flex-1 items-center justify-end gap-2">
          <ThemeToggle />
          {/* desktop */}
          <div className="hidden items-center gap-2 sm:flex">
            {profile ? (
              <>
                <Link
                  href="/conta"
                  className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
                >
                  Olá,{" "}
                  <span className="font-medium text-foreground">{firstName || "você"}</span>
                </Link>
                <form action={logout}>
                  <button className="rounded-lg border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary">
                    Sair
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className={navLink}>
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow active:scale-[0.98]"
                >
                  Criar conta
                </Link>
              </>
            )}
          </div>

          {/* mobile */}
          <MobileMenu
            authed={Boolean(profile)}
            isOrganizer={isOrganizer}
            firstName={firstName}
          />
        </div>
      </div>
    </header>
  );
}
