import type { MetadataRoute } from "next";
import { getPublishedEvents } from "@/lib/queries/events";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();

  const staticPaths = [
    "",
    "/eventos",
    "/sobre",
    "/produtores",
    "/favoritos",
    "/termos",
    "/privacidade",
    "/reembolso",
  ];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
  }));

  try {
    const events = await getPublishedEvents();
    for (const e of events) {
      entries.push({ url: `${base}/eventos/${e.slug}`, lastModified: now });
    }
  } catch {
    // Sem acesso ao banco no build → mantém só as páginas estáticas.
  }

  return entries;
}
