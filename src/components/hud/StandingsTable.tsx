import type { Standing } from "@/lib/data/types";
import { Movement, cx } from "./primitives";

/** Scoreboard rows: rank, movement, manager/team, GW pts, total in tabular mono (PRD 5.4). */
export function StandingsTable({ rows, labels, highlightTop = 3 }: { rows: Standing[]; labels: { rank: string; team: string; gw: string; total: string }; highlightTop?: number }) {
  return (
    <div className="glass overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-stroke">
            <th scope="col" className="hud-label w-16 px-4 py-3">{labels.rank}</th>
            <th scope="col" className="hud-label px-2 py-3">{labels.team}</th>
            <th scope="col" className="hud-label w-14 px-2 py-3 text-right">{labels.gw}</th>
            <th scope="col" className="hud-label w-20 px-4 py-3 text-right">{labels.total}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.fplEntryId} className={cx("border-b border-white/5 last:border-0 transition-colors hover:bg-white/[0.03]", r.rank <= highlightTop && "bg-gradient-to-r from-gold/[0.07] to-transparent")}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className={cx("font-mono text-sm font-semibold tabular", r.rank === 1 ? "text-gold" : "text-hi")}>{r.rank}</span>
                  <Movement rank={r.rank} lastRank={r.lastRank} />
                </div>
              </td>
              <td className="px-2 py-3">
                <div className="font-medium leading-tight">{r.team}</div>
                <div className="text-xs text-mid">{r.manager}</div>
              </td>
              <td className="px-2 py-3 text-right font-mono text-sm tabular text-cyan">{r.gwPoints}</td>
              <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular">{r.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
