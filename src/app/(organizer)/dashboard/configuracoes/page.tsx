import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getOrganizerProfile } from "@/lib/queries/dashboard";
import { OrganizerForm } from "@/components/dashboard/organizer-form";

export const metadata = { title: "Configurações — Rolezz" };

export default async function ConfiguracoesPage() {
  const profile = await getOrganizerProfile();
  if (!profile) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">
        Configurações da produtora
      </h1>
      <p className="mt-1 text-muted-foreground">
        Esses dados aparecem na sua{" "}
        <Link
          href={`/produtor/${profile.slug}`}
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          página pública <ExternalLink className="size-3.5" />
        </Link>
        .
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
        <OrganizerForm
          defaultValues={{
            name: profile.name,
            description: profile.description ?? "",
            logoUrl: profile.logoUrl ?? "",
          }}
        />
      </div>
    </div>
  );
}
