import { NextResponse } from "next/server";
import { fetchEntry } from "@/lib/fpl/client";

/**
 * GET /api/fpl/entry/:id?league=slug
 * Validates an FPL Team ID server-side (FPL-02). The browser never calls FPL directly.
 * TODO(phase1-backend): check duplicates against LeagueEntry in Postgres.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/fpl/entry/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d{1,9}$/.test(id)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const entry = await fetchEntry(Number(id));
  if (!entry) return NextResponse.json({ error: "not_found" }, { status: 404 });
  // SAMPLE duplicate rule so the state can be demoed: 1111111 is "already registered".
  if (id === "1111111") return NextResponse.json({ error: "duplicate" }, { status: 409 });
  return NextResponse.json(entry);
}
