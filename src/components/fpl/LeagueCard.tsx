import Link from "next/link";
import type { League } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { Badge, Meter } from "@/components/hud/primitives";

const accentText = { crimson: "text-crimson", gold: "text-gold", cyan: "text-cyan", pitch: "text-pitch" } as const;

export function LeagueCard({ league: l, lang, t }: { league: League; lang: Locale; t: Dictionary }) {
  return (
    <Link href={`/${lang}/fpl/leagues/${l.slug}`} className="glass glass-hover group flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold leading-tight">{l.name[lang]}</h3>
          <div className="mt-1 flex gap-2">
            <Badge tone={l.type === "survival" ? "gold" : "neutral"}>{l.type === "survival" ? t.fpl.typeSurvival : t.fpl.typeClassic}</Badge>
          </div>
        </div>
        <div className="text-right">
          <div className="hud-label">{t.fpl.fee}</div>
          <div className={`font-display text-xl font-bold tabular ${accentText[l.accent]}`}>
            {l.feePaisa === 0 ? t.fpl.free : formatNpr(l.feePaisa, lang)}
          </div>
        </div>
      </div>
      {l.prizePoolPaisa > 0 && (
        <div className="mt-4 rounded-lg border border-gold/15 bg-gold/[0.05] px-3 py-2">
          <span className="hud-label">{t.fpl.prizes}</span>
          <span className="ml-2 font-mono text-sm font-semibold tabular text-gold">{formatNpr(l.prizePoolPaisa, lang)}</span>
        </div>
      )}
      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-mid">
          <span>{t.fpl.capacity}</span>
          <span className="font-mono tabular">{formatNumber(l.filled, lang)} / {formatNumber(l.capacity, lang)}</span>
        </div>
        <Meter value={l.filled} max={l.capacity} tone={l.accent} />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-stroke pt-3 text-xs text-mid">
        <span>{t.fpl.deadline}: {formatDate(l.closesAt, lang)}</span>
        <span className="font-semibold text-hi transition-transform group-hover:translate-x-0.5">{t.fpl.register} →</span>
      </div>
    </Link>
  );
}
