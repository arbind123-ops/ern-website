import type { Localized } from "./types";

/**
 * Supporters League (futsal) data. SAMPLE: Season 1 results below are placeholders
 * until ERN shares the real fixtures, scores and scorers. The shapes mirror the
 * PRD schema (Club, Player, Tournament, Match, MatchEvent), so real data drops in.
 */

export type Club = {
  slug: string;
  name: string;
  short: string;
  colors: [string, string];
  founded?: number;
};

export type Player = { id: string; club: string; name: string; pos: "GK" | "DEF" | "MID" | "FWD"; no: number };

export type EventType = "goal" | "own_goal" | "yellow" | "red";
export type MatchEvent = { type: EventType; player: string; minute: number };

export type Stage = "group" | "semi" | "third" | "final";
export type Match = {
  id: string;
  season: string;
  stage: Stage;
  group?: "A" | "B";
  home: string;
  away: string;
  kickoff: string;
  homeGoals: number;
  awayGoals: number;
  penalties?: [number, number];
  events: MatchEvent[];
};

export type Season = {
  slug: string;
  number: number;
  name: Localized;
  status: "completed" | "registration" | "live";
  entryFeePaisa?: number; // SAMPLE fee until the Board confirms
  venue: Localized;
  startsAt: string;
  endsAt?: string;
  format: Localized;
  champion?: string;
  runnerUp?: string;
  groups?: Record<"A" | "B", string[]>;
};

export const clubs: Club[] = [
  { slug: "liverpool-fans-nepal", name: "Liverpool Fans Nepal", short: "LFN", colors: ["#c8102e", "#00b2a9"] },
  { slug: "barca-nepal", name: "Barca Nepal", short: "BCN", colors: ["#a50044", "#004d98"] },
  { slug: "manutd-supporters-nepal", name: "Manchester United Supporters Club Nepal", short: "MUN", colors: ["#da291c", "#fbe122"] },
  { slug: "real-madrid-fans-nepal", name: "Real Madrid Fans Club Nepal", short: "RMA", colors: ["#febe10", "#00529f"] },
  { slug: "arsenal-nepal", name: "Arsenal Supporters Nepal", short: "ARS", colors: ["#ef0107", "#9c824a"] },
  { slug: "chelsea-nepal", name: "Chelsea Fans Nepal", short: "CHE", colors: ["#034694", "#dba111"] },
  { slug: "mancity-nepal", name: "Manchester City Fans Nepal", short: "MCI", colors: ["#6cabdd", "#1c2c5b"] },
  { slug: "spurs-nepal", name: "Spurs Nepal", short: "TOT", colors: ["#f4f6fa", "#132257"] },
];
export const getClub = (slug: string) => clubs.find((c) => c.slug === slug);

// SAMPLE squads: 7 per club (5-a-side futsal + rolling subs).
const first = ["Aashish", "Bibek", "Dipesh", "Kiran", "Nabin", "Prajwal", "Rojan", "Sagar", "Sujan", "Anil", "Bishal", "Roshan", "Suman", "Ujwal"];
const last = ["Shrestha", "Gurung", "Thapa", "Rai", "Tamang", "Maharjan", "KC", "Adhikari", "Magar", "Bhandari"];
const positions: Player["pos"][] = ["GK", "DEF", "DEF", "MID", "MID", "FWD", "FWD"];
export const players: Player[] = clubs.flatMap((c, ci) =>
  positions.map((pos, i) => ({
    id: `${c.short}-${i}`,
    club: c.slug,
    name: `${first[(ci * 3 + i * 5) % first.length]} ${last[(ci * 7 + i * 3) % last.length]}`,
    pos,
    no: pos === "GK" ? 1 : [4, 5, 8, 10, 9, 11][i - 1],
  })),
);
export const getPlayer = (id: string) => players.find((p) => p.id === id);
export const squad = (club: string) => players.filter((p) => p.club === club);

export const seasons: Season[] = [
  {
    slug: "season-1",
    number: 1,
    name: { en: "ERN Supporters League · Season 1", ne: "ERN समर्थक लिग · सिजन १" },
    status: "completed",
    venue: { en: "Futsal arena, Kathmandu (sample)", ne: "फुटसल एरिना, काठमाडौं (नमुना)" },
    startsAt: "2026-09-05T09:00:00Z",
    endsAt: "2026-10-17T13:00:00Z",
    format: { en: "8 clubs · 2 groups of 4 · semi-finals · final", ne: "८ क्लब · ४-४ को २ समूह · सेमिफाइनल · फाइनल" },
    groups: {
      A: ["liverpool-fans-nepal", "real-madrid-fans-nepal", "chelsea-nepal", "spurs-nepal"],
      B: ["barca-nepal", "manutd-supporters-nepal", "arsenal-nepal", "mancity-nepal"],
    },
  },
  {
    slug: "season-2",
    number: 2,
    name: { en: "ERN Supporters League · Season 2", ne: "ERN समर्थक लिग · सिजन २" },
    status: "registration",
    entryFeePaisa: 500000,
    venue: { en: "Venue to be announced", ne: "स्थान घोषणा हुन बाँकी" },
    startsAt: "2027-03-06T09:00:00Z",
    format: { en: "Up to 12 clubs · groups + knockout", ne: "१२ क्लबसम्म · समूह + नकआउट" },
  },
];
export const getSeason = (slug: string) => seasons.find((s) => s.slug === slug);

/* ---------- Season 1 SAMPLE results ---------- */
type Spec = [Stage, ("A" | "B") | undefined, string, string, number, number, string, [number, number]?];
const S1: Spec[] = [
  ["group", "A", "liverpool-fans-nepal", "spurs-nepal", 5, 2, "2026-09-05T09:00:00Z"],
  ["group", "A", "real-madrid-fans-nepal", "chelsea-nepal", 3, 3, "2026-09-05T10:00:00Z"],
  ["group", "B", "barca-nepal", "mancity-nepal", 4, 1, "2026-09-05T11:00:00Z"],
  ["group", "B", "manutd-supporters-nepal", "arsenal-nepal", 2, 4, "2026-09-05T12:00:00Z"],
  ["group", "A", "liverpool-fans-nepal", "chelsea-nepal", 2, 2, "2026-09-12T09:00:00Z"],
  ["group", "A", "real-madrid-fans-nepal", "spurs-nepal", 6, 1, "2026-09-12T10:00:00Z"],
  ["group", "B", "barca-nepal", "arsenal-nepal", 3, 3, "2026-09-12T11:00:00Z"],
  ["group", "B", "manutd-supporters-nepal", "mancity-nepal", 5, 3, "2026-09-12T12:00:00Z"],
  ["group", "A", "liverpool-fans-nepal", "real-madrid-fans-nepal", 4, 3, "2026-09-19T09:00:00Z"],
  ["group", "A", "chelsea-nepal", "spurs-nepal", 3, 1, "2026-09-19T10:00:00Z"],
  ["group", "B", "barca-nepal", "manutd-supporters-nepal", 2, 1, "2026-09-19T11:00:00Z"],
  ["group", "B", "arsenal-nepal", "mancity-nepal", 4, 2, "2026-09-19T12:00:00Z"],
  ["semi", undefined, "liverpool-fans-nepal", "arsenal-nepal", 3, 2, "2026-10-10T09:00:00Z"],
  ["semi", undefined, "barca-nepal", "real-madrid-fans-nepal", 4, 4, "2026-10-10T11:00:00Z", [3, 2]],
  ["third", undefined, "arsenal-nepal", "real-madrid-fans-nepal", 5, 3, "2026-10-17T10:00:00Z"],
  ["final", undefined, "liverpool-fans-nepal", "barca-nepal", 3, 2, "2026-10-17T12:00:00Z"],
];

/** Spread goals over a club's outfield players, deterministically, weighted to forwards. */
function goalEvents(club: string, n: number, seed: number): MatchEvent[] {
  const sq = squad(club).filter((p) => p.pos !== "GK");
  const weights = [0, 1, 2, 3, 4, 4, 5, 5, 5, 3]; // index into outfield list (DEF..FWD)
  return Array.from({ length: n }, (_, i) => {
    const pick = sq[weights[(seed * 7 + i * 3) % weights.length] % sq.length];
    return { type: "goal" as const, player: pick.id, minute: 3 + ((seed * 11 + i * 9) % 37) };
  });
}

export const matches: Match[] = S1.map(([stage, group, home, away, hg, ag, kickoff, pens], i) => {
  const events = [...goalEvents(home, hg, i + 1), ...goalEvents(away, ag, i + 5)];
  if (i % 3 === 0) events.push({ type: "yellow", player: squad(away)[1 + (i % 5)].id, minute: 18 + i });
  if (i % 4 === 1) events.push({ type: "yellow", player: squad(home)[2 + (i % 4)].id, minute: 25 });
  if (i === 7) events.push({ type: "red", player: squad(away)[2].id, minute: 33 });
  events.sort((a, b) => a.minute - b.minute);
  return { id: `s1-m${i + 1}`, season: "season-1", stage, group, home, away, kickoff, homeGoals: hg, awayGoals: ag, penalties: pens, events };
});

seasons[0].champion = "liverpool-fans-nepal";
seasons[0].runnerUp = "barca-nepal";

export const seasonMatches = (season: string) => matches.filter((m) => m.season === season);

/* ---------- Derived tables (computed from match events, PRD SUP-07) ---------- */
export type TableRow = { club: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number };

export function groupTable(season: string, group: "A" | "B"): TableRow[] {
  const s = getSeason(season);
  const rows = new Map<string, TableRow>((s?.groups?.[group] ?? []).map((c) => [c, { club: c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]));
  for (const m of seasonMatches(season).filter((x) => x.stage === "group" && x.group === group)) {
    const h = rows.get(m.home)!, a = rows.get(m.away)!;
    h.p++; a.p++;
    h.gf += m.homeGoals; h.ga += m.awayGoals; a.gf += m.awayGoals; a.ga += m.homeGoals;
    if (m.homeGoals > m.awayGoals) { h.w++; a.l++; h.pts += 3; }
    else if (m.homeGoals < m.awayGoals) { a.w++; h.l++; a.pts += 3; }
    else { h.d++; a.d++; h.pts++; a.pts++; }
  }
  return [...rows.values()].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
}

export function goldenBoot(season: string, limit = 10) {
  const goals = new Map<string, number>();
  for (const m of seasonMatches(season)) for (const e of m.events) if (e.type === "goal") goals.set(e.player, (goals.get(e.player) ?? 0) + 1);
  return [...goals.entries()].map(([id, g]) => ({ player: getPlayer(id)!, goals: g })).sort((a, b) => b.goals - a.goals || a.player.name.localeCompare(b.player.name)).slice(0, limit);
}

/** Golden Glove: fewest goals conceded per match by each club's keeper. */
export function goldenGlove(season: string) {
  const stats = new Map<string, { conceded: number; played: number; clean: number }>();
  for (const m of seasonMatches(season)) {
    for (const [club, against] of [[m.home, m.awayGoals], [m.away, m.homeGoals]] as const) {
      const s = stats.get(club) ?? { conceded: 0, played: 0, clean: 0 };
      s.conceded += against; s.played++; if (against === 0) s.clean++;
      stats.set(club, s);
    }
  }
  return [...stats.entries()]
    .map(([club, s]) => ({ player: squad(club).find((p) => p.pos === "GK")!, ...s, perMatch: s.conceded / s.played }))
    .sort((a, b) => a.perMatch - b.perMatch);
}

/** Fair Play: yellow = 1, red = 3, lowest wins. */
export function fairPlay(season: string) {
  const pts = new Map<string, { yellow: number; red: number }>(clubs.map((c) => [c.slug, { yellow: 0, red: 0 }]));
  for (const m of seasonMatches(season)) for (const e of m.events) {
    const club = getPlayer(e.player)?.club; if (!club) continue;
    if (e.type === "yellow") pts.get(club)!.yellow++;
    if (e.type === "red") pts.get(club)!.red++;
  }
  return [...pts.entries()].map(([club, c]) => ({ club, ...c, points: c.yellow + c.red * 3 })).sort((a, b) => a.points - b.points);
}

export function clubRecord(season: string, club: string) {
  const ms = seasonMatches(season).filter((m) => m.home === club || m.away === club);
  let w = 0, d = 0, l = 0, gf = 0, ga = 0;
  for (const m of ms) {
    const home = m.home === club;
    const f = home ? m.homeGoals : m.awayGoals, a = home ? m.awayGoals : m.homeGoals;
    gf += f; ga += a;
    const pen = m.penalties ? (home ? m.penalties[0] - m.penalties[1] : m.penalties[1] - m.penalties[0]) : 0;
    if (f > a || (f === a && pen > 0)) w++; else if (f < a || pen < 0) l++; else d++;
  }
  return { played: ms.length, w, d, l, gf, ga, matches: ms };
}
