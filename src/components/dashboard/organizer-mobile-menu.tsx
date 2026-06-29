"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const item =
  "block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary";

export function OrganizerMobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-lg border border-border text-foreground transition-colors hover:bg-secondary"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={close}
            className="fixed inset-0 top-16 z-40 cursor-default bg-foreground/20 backdrop-blur-sm"
          />
          <div className="fixed inset-x-0 top-16 z-50 border-b border-border bg-background p-4 shadow-pop">
            <nav className="flex flex-col gap-1">
              <Link href="/dashboard" className={item} onClick={close}>
                Eventos
              </Link>
              <Link href="/dashboard/pagamentos" className={item} onClick={close}>
                Pagamentos
              </Link>
              <Link href="/dashboard/reembolsos" className={item} onClick={close}>
                Reembolsos
              </Link>
              <Link href="/dashboard/configuracoes" className={item} onClick={close}>
                Configurações
              </Link>
              <Link href="/eventos" className={item} onClick={close}>
                Ver site
              </Link>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
