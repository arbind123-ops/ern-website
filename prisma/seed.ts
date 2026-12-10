/**
 * Seed: current season, the two FPL leagues, supporter clubs and Supporters League seasons.
 * Values mirror src/lib/data so the public pages and checkout agree. Fees are SAMPLES until
 * the Board confirms them. Safe to re-run (upserts).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { leagues } from "../src/lib/data/leagues";
import { clubs, seasons } from "../src/lib/data/supporters";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const season = await db.season.upsert({ where: { label: "2026/27" }, create: { label: "2026/27", current: true }, update: { current: true } });

  for (const l of leagues) {
    const data = {
      seasonId: season.id,
      type: l.type === "survival" ? ("SURVIVAL" as const) : ("CLASSIC" as const),
      nameEn: l.name.en,
      nameNe: l.name.ne,
      feePaisa: l.feePaisa,
      capacity: l.capacity,
      closesAt: new Date(l.closesAt),
      // Classic: set the real FPL private league id and code once the Board creates the league in FPL.
      fplLeagueId: l.type === "classic" ? Number(process.env.SEED_CLASSIC_FPL_LEAGUE_ID ?? 0) || null : null,
      joinCode: l.type === "classic" ? process.env.SEED_CLASSIC_JOIN_CODE ?? "ern-demo" : null,
      startGw: 17,
    };
    await db.fplLeague.upsert({ where: { slug: l.slug }, create: { slug: l.slug, ...data }, update: data });
  }

  for (const c of clubs) {
    const data = { name: c.name, short: c.short, colorPrimary: c.colors[0], colorSecondary: c.colors[1], verified: true };
    await db.club.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
  }

  for (const s of seasons) {
    const data = {
      number: s.number,
      nameEn: s.name.en,
      nameNe: s.name.ne,
      status: s.status === "completed" ? ("COMPLETED" as const) : s.status === "live" ? ("LIVE" as const) : ("REGISTRATION" as const),
      feePaisa: s.entryFeePaisa ?? 0,
      venue: s.venue.en,
      startsAt: new Date(s.startsAt),
      endsAt: s.endsAt ? new Date(s.endsAt) : null,
    };
    await db.tournament.upsert({ where: { slug: s.slug }, create: { slug: s.slug, ...data }, update: data });
  }
  console.log("seeded:", { leagues: leagues.length, clubs: clubs.length, tournaments: seasons.length });
}

main().finally(() => db.$disconnect());
