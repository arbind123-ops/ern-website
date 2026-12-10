import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { getLeague, leagues, sampleStandings } from "@/lib/data/leagues";
import { season } from "@/lib/data/season";
import { LiveChip } from "@/components/hud/primitives";
import { StandingsTable } from "@/components/hud/StandingsTable";

export function generateStaticParams() {
  return locales.flatMap((lang) => leagues.map((l) => ({ lang, league: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/fpl/standings/[league]">): Promise<Metadata> {
  const { lang, league } = await params;
  const l = getLeague(league);
  return l && hasLocale(lang) ? { title: `${getDictionary(lang).fpl.standingsTitle}: ${l.name[lang]}` } : {};
}

/**
 * Live standings (FPL-05). Production reads StandingSnapshot rows written by the
 * sync job (every 10 min in live GWs), so this page never calls FPL directly.
 */
export default async function Standings({ params }: PageProps<"/[lang]/fpl/standings/[league]">) {
  const { lang, league } = await params;
  const l = getLeague(league);
  if (!hasLocale(lang) || !l) notFound();
  const t = getDictionary(lang);
  const rows = sampleStandings(l.slug);
  return (
    <div className="py-10">
      <Link href={`/${lang}/fpl/leagues/${l.slug}`} className="text-sm text-cyan hover:underline">← {l.name[lang]}</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">{t.fpl.standingsTitle}</h1>
        <LiveChip label={`${t.ticker.gw} ${formatNumber(season.currentGw, lang)} · ${t.ticker.live}`} />
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="League">
        {leagues.map((x) => (
          <Link
            key={x.slug}
            href={`/${lang}/fpl/standings/${x.slug}`}
            role="tab"
            aria-selected={x.slug === l.slug}
            className={`h-10 shrink-0 rounded-lg border px-4 text-sm leading-10 ${x.slug === l.slug ? "border-crimson/50 bg-crimson/15 text-hi" : "border-stroke text-mid hover:text-hi"}`}
          >
            {x.name[lang]}
          </Link>
        ))}
      </div>
      <div className="mt-6">
        <StandingsTable rows={rows} labels={{ rank: t.fpl.rank, team: t.fpl.team, gw: t.fpl.gwPts, total: t.fpl.total }} />
      </div>
      <p className="mt-3 font-mono text-xs text-low">
        {t.fpl.lastUpdated}: {formatDate(season.lastSyncedAt, lang, true)} NPT · sample data
      </p>
    </div>
  );
}
