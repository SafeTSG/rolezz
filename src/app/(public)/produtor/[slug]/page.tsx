import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrganizerPage } from "@/lib/queries/organizers";
import { EventCard } from "@/components/events/event-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const org = await getOrganizerPage(slug);
  return { title: org ? `${org.name} — Rolezz` : "Produtor — Rolezz" };
}

export default async function ProdutorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await getOrganizerPage(slug);
  if (!org) notFound();

  return (
    <div>
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 sm:h-40">
        <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-12 flex items-end gap-4">
          {org.logoUrl ? (
            <Image
              src={org.logoUrl}
              alt={org.name}
              width={88}
              height={88}
              className="size-[88px] rounded-2xl object-cover ring-4 ring-background"
            />
          ) : (
            <div className="grid size-[88px] place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-3xl font-bold text-primary-foreground ring-4 ring-background">
              {org.name.charAt(0)}
            </div>
          )}
          <div className="pb-1">
            <h1 className="text-2xl font-bold tracking-tight">{org.name}</h1>
            {org.description && (
              <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                {org.description}
              </p>
            )}
          </div>
        </div>

        <h2 className="mb-4 mt-8 text-lg font-semibold">Eventos</h2>
        {org.events.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Nenhum evento publicado no momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {org.events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
