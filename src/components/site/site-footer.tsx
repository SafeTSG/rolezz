import Link from "next/link";
import { Ticket } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-border bg-secondary/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
            <Ticket className="size-4" />
          </span>
          <div>
            <p className="font-semibold leading-none">Rolezz</p>
            <p className="mt-1 text-xs text-muted-foreground">
              O ingresso do seu rolê.
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <Link href="/eventos" className="transition-colors hover:text-foreground">
            Explorar eventos
          </Link>
          <Link href="/sobre" className="transition-colors hover:text-foreground">
            Sobre nós
          </Link>
          <Link href="/produtores" className="transition-colors hover:text-foreground">
            Para produtores
          </Link>
          <Link href="/login" className="transition-colors hover:text-foreground">
            Entrar
          </Link>
        </nav>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Rolezz</p>
          <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/termos" className="transition-colors hover:text-foreground">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="transition-colors hover:text-foreground">
              Privacidade
            </Link>
            <Link href="/reembolso" className="transition-colors hover:text-foreground">
              Reembolso
            </Link>
            <a
              href="mailto:contato@rolezz.com.br"
              className="transition-colors hover:text-foreground"
            >
              Contato
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
