export type GwScore = { entryId: string; points: number; transferCost: number; transfers: number };

/**
 * Survival rule: lowest net GW score (points minus hit cost) among survivors is out.
 * Tie on the lowest score: the manager who made MORE transfers goes out
 * (fewer transfers survives). If still tied, every tied manager goes out.
 * Never eliminates the last survivor(s): if everyone is tied, nobody goes out.
 */
export function pickEliminated(scores: GwScore[]): string[] {
  if (scores.length <= 1) return [];
  const net = scores.map((s) => ({ ...s, net: s.points - s.transferCost }));
  const min = Math.min(...net.map((s) => s.net));
  let low = net.filter((s) => s.net === min);
  if (low.length > 1) {
    const maxT = Math.max(...low.map((s) => s.transfers));
    low = low.filter((s) => s.transfers === maxT);
  }
  if (low.length === scores.length) return [];
  return low.map((s) => s.entryId);
}
