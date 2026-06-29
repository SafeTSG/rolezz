"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

const KEY = "rolezz:storage-ok";

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      // localStorage indisponível — não mostra
    }
  }, []);

  if (!show) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignora
    }
    setShow(false);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4">
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-pop">
        <p className="flex-1 text-xs text-muted-foreground">
          Usamos armazenamento local para lembrar seus favoritos e eventos vistos.
          Ao continuar, você concorda com a{" "}
          <Link href="/privacidade" className="text-primary underline">
            Política de Privacidade
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Entendi
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
