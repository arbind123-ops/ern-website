import { NextResponse } from "next/server";
import { fetchEntry } from "@/lib/fpl/client";
import { db } from "@/server/db";

/**
 * GET /api/fpl/entry/:id?league=slug
 * Validates an FPL Team ID server-side (FPL-02). The browser never calls FPL directly.
 * With ?league, also reports 409 if the team is already in that league.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/fpl/entry/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d{1,9}$/.test(id)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const entry = await fetchEntry(Number(id));
  if (!entry) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const slug = new URL(request.url).searchParams.get("league");
  if (slug) {
    const taken = await db.leagueEntry.findFirst({
      where: { league: { slug }, fplTeam: { fplEntryId: Number(id) }, status: { in: ["PAID", "JOINED", "ELIMINATED"] } },
      select: { id: true },
    });
    if (taken) return NextResponse.json({ error: "duplicate" }, { status: 409 });
  }
  return NextResponse.json(entry);
}
