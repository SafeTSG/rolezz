import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getPublishedEventsByOrganizer } from "@/lib/queries/events";
import type { EventListItem } from "@/types/event";

export type OrganizerPage = {
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  events: EventListItem[];
};

/** Perfil público de uma produtora (por slug) + seus eventos publicados. */
export const getOrganizerPage = cache(async (
  slug: string,
): Promise<OrganizerPage | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizers")
    .select("id, name, slug, description, logo_url")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) return null;
  const org = data as {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    logo_url: string | null;
  };

  const events = await getPublishedEventsByOrganizer(org.id);

  return {
    name: org.name,
    slug: org.slug,
    description: org.description,
    logoUrl: org.logo_url,
    events,
  };
});
