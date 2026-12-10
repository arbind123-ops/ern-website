import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { season } from "@/lib/data/season";
import { leagues } from "@/lib/data/leagues";
import { formatNumber } from "@/lib/i18n/format";

/** Live GW ticker strip under the HUD bar (PRD 5.3). Content duplicated for a seamless loop. */
export function GwTicker({ lang, t }: { lang: Locale; t: Dictionary }) {
  const items = [
    `${t.ticker.gw} ${formatNumber(season.currentGw, lang)} · ${t.ticker.live}`,
    `${t.home.topManager}: ${season.topManager.name} · ${formatNumber(season.topManager.points, lang)} pts`,
    `${t.home.avgPoints}: ${formatNumber(season.ernAverage, lang)} pts`,
    ...leagues.filter((l) => l.feePaisa > 0).map((l) => `${l.name[lang]} · ${formatNumber(l.filled, lang)}/${formatNumber(l.capacity, lang)}`),
  ];
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((s, i) => (
        <span key={i} className="flex items-center gap-2 whitespace-nowrap">
          <span className="size-1 rounded-full bg-crimson" aria-hidden />
          {s}
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-b border-stroke bg-surface/60 font-mono text-[11px] uppercase tracking-wider text-mid" aria-label="Gameweek ticker">
      <div className="flex w-max animate-ticker py-1.5">
        {row}
        <div aria-hidden className="flex">{row}</div>
      </div>
    </div>
  );
}
