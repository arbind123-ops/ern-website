import "server-only";
import { db } from "@/server/db";
import { pickEliminated, type GwScore } from "./survival";

const FPL = "https://fantasy.premierleague.com/api";
const get = async (path: string) => {
  const r = await fetch(`${FPL}${path}`, { headers: { "User-Agent": "ern-website" }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`FPL ${r.status} ${path}`);
  return r.json();
};

/** All FPL entry ids in a classic private league (paged standings + new entries). */
export async function classicLeagueEntryIds(fplLeagueId: number): Promise<Set<number>> {
  const ids = new Set<number>();
  for (let page = 1; page < 200; page++) {
    const d = await get(`/leagues-classic/${fplLeagueId}/standings/?page_standings=${page}&page_new_entries=${page}`);
    for (const r of d.standings?.results ?? []) ids.add(r.entry);
    for (const r of d.new_entries?.results ?? []) ids.add(r.entry);
    if (!d.standings?.has_next && !d.new_entries?.has_next) break;
  }
  return ids;
}

/** FPL-04: mark paid entries that have joined; report joined-but-unpaid and paid-not-joined >48h. */
export async function runJoinCheck() {
  const leagues = await db.fplLeague.findMany({ where: { active: true, type: "CLASSIC", fplLeagueId: { not: null } } });
  const report = [];
  for (const l of leagues) {
    const inFpl = await classicLeagueEntryIds(l.fplLeagueId!);
    const entries = await db.leagueEntry.findMany({ where: { leagueId: l.id, status: { in: ["PAID", "JOINED"] } }, include: { fplTeam: true } });
    const paidIds = new Set(entries.map((e) => e.fplTeam.fplEntryId));
    const nowJoined = entries.filter((e) => e.status === "PAID" && inFpl.has(e.fplTeam.fplEntryId));
    if (nowJoined.length) await db.leagueEntry.updateMany({ where: { id: { in: nowJoined.map((e) => e.id) } }, data: { status: "JOINED", joinedAt: new Date() } });
    const unpaid = [...inFpl].filter((id) => !paidIds.has(id));
    const stale = entries.filter((e) => e.status === "PAID" && !inFpl.has(e.fplTeam.fplEntryId) && Date.now() - e.createdAt.getTime() > 48 * 3600_000);
    report.push({ league: l.slug, joined: nowJoined.length, joinedNotPaid: unpaid, paidNotJoined: stale.map((e) => e.fplTeam.fplEntryId) });
  }
  await db.auditLog.create({ data: { action: "job.join_check", entity: "System", entityId: "fpl", after: report } });
  return report;
}

/** Survival: score one finished GW for every survival league and eliminate. Idempotent per GW. */
export async function runSurvival(gw: number) {
  const leagues = await db.fplLeague.findMany({ where: { active: true, type: "SURVIVAL", startGw: { lte: gw } } });
  const report = [];
  for (const l of leagues) {
    const done = await db.leagueEntry.count({ where: { leagueId: l.id, eliminatedGw: gw } });
    if (done) { report.push({ league: l.slug, gw, skipped: "already processed" }); continue; }
    const alive = await db.leagueEntry.findMany({ where: { leagueId: l.id, status: "JOINED" }, include: { fplTeam: true } });
    const scores: GwScore[] = [];
    for (const e of alive) {
      const d = await get(`/entry/${e.fplTeam.fplEntryId}/event/${gw}/picks/`);
      const h = d.entry_history ?? {};
      scores.push({ entryId: e.id, points: h.points ?? 0, transferCost: h.event_transfers_cost ?? 0, transfers: h.event_transfers ?? 0 });
    }
    const out = pickEliminated(scores);
    if (out.length) await db.leagueEntry.updateMany({ where: { id: { in: out } }, data: { status: "ELIMINATED", eliminatedGw: gw } });
    report.push({ league: l.slug, gw, alive: alive.length, eliminated: out.length });
  }
  await db.auditLog.create({ data: { action: "job.survival", entity: "System", entityId: `gw-${gw}`, after: report } });
  return report;
}
