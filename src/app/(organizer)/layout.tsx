import Link from "next/link";
import { Ticket } from "lucide-react";
import { requireOrganizer } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";
import { OrganizerMobileMenu } from "@/components/dashboard/organizer-mobile-menu";

const navLink =
  "rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

export default async function OrganizerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await requireOrganizer();

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Esquerda: logo */}
          <div className="flex flex-1 items-center">
            <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold">
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
                <Ticket className="size-4" />
              </span>
              Rolezz
              <span className="hidden text-sm font-normal text-muted-foreground sm:inline">
                Painel
              </span>
            </Link>
          </div>

          {/* Centro: navegação */}
          <nav className="hidden items-center gap-1 sm:flex">
            <Link href="/dashboard" className={navLink}>
              Eventos
            </Link>
            <Link href="/dashboard/pagamentos" className={navLink}>
              Pagamentos
            </Link>
            <Link href="/dashboard/reembolsos" className={navLink}>
              Reembolsos
            </Link>
            <Link href="/dashboard/configuracoes" className={navLink}>
              Configurações
            </Link>
          </nav>

          {/* Direita: ações */}
          <div className="flex flex-1 items-center justify-end gap-3">
            <span className="hidden text-sm text-muted-foreground md:inline">
              {profile.full_name || "Organizador"}
            </span>
            <Link
              href="/eventos"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              Ver site
            </Link>
            <form action={logout}>
              <button className="rounded-lg border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary">
                Sair
              </button>
            </form>
            <OrganizerMobileMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
