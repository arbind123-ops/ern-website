import type { League, Standing } from "./types";

// SAMPLE DATA. Fees, prizes and capacities are placeholders until the Board
// confirms this season's tiers (PRD open question 2).
export const leagues: League[] = [
  {
    slug: "ern-classic",
    fplLeagueId: 100001,
    name: { en: "ERN Classic League", ne: "ERN क्लासिक लिग" },
    type: "classic",
    feePaisa: 50000,
    prizePoolPaisa: 40000000,
    capacity: 1000,
    filled: 812,
    closesAt: "2026-12-26T11:00:00Z",
    prizeSplit: { en: "1st 40% · 2nd 25% · 3rd 15% · Monthly 20%", ne: "पहिलो ४०% · दोस्रो २५% · तेस्रो १५% · मासिक २०%" },
    rules: [
      { en: "Runs inside the official FPL game as a private classic league. Total points decide the table.", ne: "आधिकारिक एफपीएल खेलभित्र निजी क्लासिक लिगको रूपमा चल्छ। जम्मा अङ्कले तालिका तय गर्छ।" },
      { en: "After payment, one tap joins your team to the league in FPL.", ne: "भुक्तानीपछि एक ट्यापमै तपाईंको टिम एफपीएलमा लिगमा सामेल हुन्छ।" },
      { en: "10% of fees go to the Players Assistance Fund.", ne: "शुल्कको १०% खेलाडी सहयोग कोषमा जान्छ।" },
    ],
    accent: "crimson",
  },
  {
    slug: "ern-survival",
    fplLeagueId: 100002,
    name: { en: "ERN Survival League", ne: "ERN सर्भाइभल लिग" },
    type: "survival",
    feePaisa: 30000,
    prizePoolPaisa: 9000000,
    capacity: 400,
    filled: 371,
    closesAt: "2026-12-26T11:00:00Z",
    prizeSplit: { en: "Last manager standing 60% · Runner-up 25% · 3rd 15%", ne: "अन्तिमसम्म टिक्ने ६०% · दोस्रो २५% · तेस्रो १५%" },
    rules: [
      { en: "Every gameweek, the lowest scorer among survivors is eliminated (points after hits).", ne: "हरेक गेमवीक, बाँचेकामध्ये सबैभन्दा कम अङ्क ल्याउने बाहिरिन्छ (हिट घटाएपछिको अङ्क)।" },
      { en: "You're entered automatically once payment is verified. No league code needed.", ne: "भुक्तानी प्रमाणित भएपछि तपाईं स्वतः सामेल हुनुहुन्छ। लिग कोड चाहिँदैन।" },
      { en: "Ties on the lowest score: fewer transfers made survives.", ne: "न्यूनतम अङ्क बराबर भए कम ट्रान्सफर गर्ने टिक्छ।" },
    ],
    accent: "gold",
  },
];

export const getLeague = (slug: string) => leagues.find((l) => l.slug === slug);

const managers = [
  ["Sushil K.", "Kathmandu Kings"], ["Anjana T.", "Thamel Tikitaka"], ["Prabin G.", "Pokhara Pressers"],
  ["Rojina S.", "Lalitpur Lions"], ["Bikash R.", "Bhaktapur Bombers"], ["Nirajan P.", "Everest XI"],
  ["Sagar B.", "Chitwan Chargers"], ["Pooja M.", "Dhulikhel Diamonds"], ["Kiran L.", "Butwal Ballers"],
  ["Aayush D.", "Biratnagar Blitz"], ["Sunita K.", "Momo FC"], ["Rabin H.", "Ramailo Rovers"],
] as const;

/** SAMPLE standings, deterministic so builds are stable. */
export function sampleStandings(slug: string): Standing[] {
  const seed = slug.length * 7;
  return managers
    .map(([manager, team], i) => {
      const total = 1012 - i * 9 - ((seed + i * 13) % 7);
      const gwPoints = 40 + ((seed * (i + 3)) % 58);
      return { manager, team, total, gwPoints, fplEntryId: 2_000_000 + i * 7919 + seed };
    })
    .sort((a, b) => b.total - a.total)
    .map((s, i) => ({ ...s, rank: i + 1, lastRank: Math.max(1, i + 1 + (((i + seed) % 5) - 2)) }));
}

export type SurvivalRow = { manager: string; team: string; gwPoints: number; total: number; fplEntryId: number; status: "alive" | "eliminated"; outGw?: number };

/** SAMPLE survival table: survivors first (by GW score), then eliminated, latest first. */
export function sampleSurvival(currentGw: number): { alive: SurvivalRow[]; eliminated: SurvivalRow[]; startCount: number } {
  const rows = sampleStandings("ern-survival");
  const alive = rows.slice(0, 7).map((r) => ({ ...r, status: "alive" as const })).sort((a, b) => b.gwPoints - a.gwPoints);
  const eliminated = rows.slice(7).map((r, i) => ({ ...r, status: "eliminated" as const, outGw: currentGw - 1 - i })).sort((a, b) => (b.outGw ?? 0) - (a.outGw ?? 0));
  return { alive, eliminated, startCount: 371 };
}
