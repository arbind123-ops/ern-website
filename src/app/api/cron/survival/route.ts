import { NextResponse } from "next/server";
import { runSurvival } from "@/server/jobs/fpl";

/** Run after a GW is finalised: GET /api/cron/survival?gw=17 with Authorization: Bearer $CRON_SECRET. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const gw = Number(new URL(req.url).searchParams.get("gw"));
  if (!Number.isInteger(gw) || gw < 1 || gw > 38) return NextResponse.json({ error: "gw required" }, { status: 400 });
  return NextResponse.json(await runSurvival(gw));
}
