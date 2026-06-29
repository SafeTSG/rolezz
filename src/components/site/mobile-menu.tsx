"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { logout } from "@/app/(auth)/actions";

type Props = {
  authed: boolean;
  isOrganizer: boolean;
  firstName: string;
};

const item =
  "block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary";

export function MobileMenu({ authed, isOrganizer, firstName }: Props) {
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
            className="fixed inset-0 top-16 z-40 cursor-default bg-black/50 backdrop-blur-sm"
          />
          <div className="fixed inset-x-0 top-16 z-50 border-b border-border bg-background p-4 shadow-pop">
            <nav className="flex flex-col gap-1">
              <Link href="/eventos" className={item} onClick={close}>
                Eventos
              </Link>
              <Link href="/favoritos" className={item} onClick={close}>
                Favoritos
              </Link>
              <Link href="/sobre" className={item} onClick={close}>
                Sobre
              </Link>
              {!isOrganizer && (
                <Link href="/produtores" className={item} onClick={close}>
                  Para produtores
                </Link>
              )}
              {isOrganizer && (
                <Link
                  href="/dashboard"
                  className={`${item} inline-flex items-center gap-2`}
                  onClick={close}
                >
                  <LayoutDashboard className="size-4" /> Painel
                </Link>
              )}
              {authed && (
                <Link href="/meus-ingressos" className={item} onClick={close}>
                  Meus ingressos
                </Link>
              )}
              {authed && (
                <Link href="/conta" className={item} onClick={close}>
                  Minha conta
                </Link>
              )}
            </nav>

            <div className="mt-3 border-t border-border pt-3">
              {authed ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    Olá,{" "}
                    <span className="font-medium text-foreground">
                      {firstName || "você"}
                    </span>
                  </span>
                  <form action={logout}>
                    <button className="rounded-lg border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-secondary">
                      Sair
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={close}
                    className="rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium transition-colors hover:bg-secondary"
                  >
                    Entrar
                  </Link>
                  <Link
                    href="/cadastro"
                    onClick={close}
                    className="rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
                  >
                    Criar conta
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
