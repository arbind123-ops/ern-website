import { NextResponse } from "next/server";
import { runJoinCheck } from "@/server/jobs/fpl";

/** Scheduled (e.g. Vercel Cron every 30 min). Requires Authorization: Bearer $CRON_SECRET. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await runJoinCheck());
}
