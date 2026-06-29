import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getCheckinStats,
  getCurrentOrganizer,
  getManageEvent,
} from "@/lib/queries/dashboard";
import { CheckinScanner } from "@/components/dashboard/checkin-scanner";

export const metadata = { title: "Check-in — Rolezz" };

export default async function CheckinPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organizer = await getCurrentOrganizer();
  if (!organizer) notFound();

  const event = await getManageEvent(id, organizer.id);
  if (!event) notFound();

  const stats = await getCheckinStats(id);

  return (
    <div className="mx-auto max-w-xl">
      <Link
        href={`/dashboard/eventos/${id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Voltar ao evento
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Check-in</h1>
      <p className="mt-1 text-muted-foreground">{event.title}</p>

      <div className="mt-6">
        <CheckinScanner
          eventId={id}
          initialCheckedIn={stats.checkedIn}
          total={stats.total}
        />
      </div>
    </div>
  );
}
