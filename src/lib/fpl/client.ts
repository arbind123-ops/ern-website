import "server-only";

/**
 * FPL API client. The FPL API is unofficial and undocumented (PRD A2), so:
 *  - it is only ever called from the server, never from the browser;
 *  - every call has a timeout and a sample-data fallback;
 *  - standings pages read cached snapshots, not this client directly.
 */
const FPL_BASE = "https://fantasy.premierleague.com/api";

export type FplEntry = {
  id: number;
  teamName: string;
  managerName: string;
  overallRank: number | null;
  source: "fpl" | "sample";
};

export async function fetchEntry(id: number): Promise<FplEntry | null> {
  if (process.env.FPL_MODE !== "live") return sampleEntry(id);
  try {
    const res = await fetch(`${FPL_BASE}/entry/${id}/`, {
      headers: { "User-Agent": "ern-website" },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`FPL ${res.status}`);
    const d = await res.json();
    return {
      id,
      teamName: d.name,
      managerName: `${d.player_first_name} ${d.player_last_name}`.trim(),
      overallRank: d.summary_overall_rank ?? null,
      source: "fpl",
    };
  } catch {
    // Degrade gracefully (PRD principle): fall back so registration isn't blocked.
    return sampleEntry(id);
  }
}

/** SAMPLE: deterministic fake team so the flow can be demoed without FPL access. */
function sampleEntry(id: number): FplEntry | null {
  if (id % 1000 === 0) return null; // lets testers see the "not found" state with e.g. 123000
  const teams = ["Momo United", "Dal Bhat Dynamos", "Himalayan Hotshots", "Kathmandu Kings", "Ramailo Rovers"];
  const names = ["Suman Shrestha", "Anisha Gurung", "Prabin Thapa", "Rohan Maharjan", "Sita Rai"];
  return {
    id,
    teamName: teams[id % teams.length],
    managerName: names[(id >> 3) % names.length],
    overallRank: 50_000 + ((id * 7919) % 4_000_000),
    source: "sample",
  };
}
