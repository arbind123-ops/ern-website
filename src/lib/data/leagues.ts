import type { League, Standing } from "./types";

// SAMPLE DATA. Fees, prizes and capacities are placeholders until the Board
// confirms this season's tiers (PRD open question 2).
export const leagues: League[] = [
  {
    slug: "ern-community",
    fplLeagueId: 100001,
    name: { en: "ERN Community League", ne: "ERN सामुदायिक लिग" },
    type: "classic",
    feePaisa: 0,
    prizePoolPaisa: 0,
    capacity: 20000,
    filled: 8412,
    closesAt: "2027-01-31T18:15:00Z",
    prizeSplit: { en: "Bragging rights and monthly badges", ne: "गर्व र मासिक ब्याज" },
    rules: [
      { en: "Open to everyone, one team per FPL account.", ne: "सबैका लागि खुला, एउटा एफपीएल खातामा एउटा टिम।" },
      { en: "Standings mirror the official FPL classic league.", ne: "तालिका आधिकारिक एफपीएल क्लासिक लिग जस्तै हुन्छ।" },
    ],
    accent: "cyan",
  },
  {
    slug: "ramailo-500",
    fplLeagueId: 100002,
    name: { en: "Ramailo 500", ne: "रमाइलो ५००" },
    type: "classic",
    feePaisa: 50000,
    prizePoolPaisa: 40000000,
    capacity: 1000,
    filled: 812,
    closesAt: "2026-12-26T11:00:00Z",
    prizeSplit: { en: "1st 40% · 2nd 25% · 3rd 15% · Monthly 20%", ne: "पहिलो ४०% · दोस्रो २५% · तेस्रो १५% · मासिक २०%" },
    rules: [
      { en: "Entry closes before the GW18 deadline.", ne: "GW18 डेडलाइनअघि दर्ता बन्द।" },
      { en: "10% of fees go to the Players Assistance Fund.", ne: "शुल्कको १०% खेलाडी सहयोग कोषमा जान्छ।" },
      { en: "Ties are split by fewest transfers made.", ne: "बराबरी भए कम ट्रान्सफर गर्नेलाई प्राथमिकता।" },
    ],
    accent: "crimson",
  },
  {
    slug: "elite-2000",
    fplLeagueId: 100003,
    name: { en: "Elite 2000", ne: "एलिट २०००" },
    type: "classic",
    feePaisa: 200000,
    prizePoolPaisa: 72000000,
    capacity: 400,
    filled: 371,
    closesAt: "2026-12-26T11:00:00Z",
    prizeSplit: { en: "1st 45% · 2nd 25% · 3rd 10% · Monthly 20%", ne: "पहिलो ४५% · दोस्रो २५% · तेस्रो १०% · मासिक २०%" },
    rules: [
      { en: "Entry closes before the GW18 deadline.", ne: "GW18 डेडलाइनअघि दर्ता बन्द।" },
      { en: "10% of fees go to the Players Assistance Fund.", ne: "शुल्कको १०% खेलाडी सहयोग कोषमा जान्छ।" },
    ],
    accent: "gold",
  },
  {
    slug: "h2h-cup",
    fplLeagueId: 100004,
    name: { en: "Head-to-Head Cup", ne: "हेड-टु-हेड कप" },
    type: "h2h",
    feePaisa: 30000,
    prizePoolPaisa: 9000000,
    capacity: 256,
    filled: 198,
    closesAt: "2026-12-19T11:00:00Z",
    prizeSplit: { en: "Winner 60% · Runner-up 25% · Semis 15%", ne: "विजेता ६०% · उपविजेता २५% · सेमी १५%" },
    rules: [
      { en: "Weekly head-to-head fixtures from GW17.", ne: "GW17 देखि साप्ताहिक हेड-टु-हेड खेल।" },
    ],
    accent: "pitch",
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
