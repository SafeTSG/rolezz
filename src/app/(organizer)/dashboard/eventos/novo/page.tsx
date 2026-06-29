import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EventForm } from "@/components/dashboard/event-form";
import { createEvent } from "@/app/(organizer)/dashboard/actions";

export const metadata = { title: "Criar evento — Rolezz" };

export default function NovoEventoPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Voltar ao painel
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Criar evento</h1>
      <p className="mt-1 text-muted-foreground">
        O evento começa como rascunho. Você adiciona os lotes e publica em
        seguida.
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
        <EventForm action={createEvent} submitLabel="Criar evento" />
      </div>
    </div>
  );
}
