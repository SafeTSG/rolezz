import { type NextRequest, NextResponse } from "next/server";
import { getPublishedEventsByIds } from "@/lib/queries/events";

/** Retorna eventos publicados a partir de uma lista de IDs (usado em /favoritos). */
export async function GET(req: NextRequest) {
  const idsParam = req.nextUrl.searchParams.get("ids") ?? "";
  const ids = idsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 100);

  if (ids.length === 0) return NextResponse.json({ events: [] });

  const events = await getPublishedEventsByIds(ids);
  return NextResponse.json({ events });
}
