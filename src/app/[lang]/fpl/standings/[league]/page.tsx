import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { getLeague, leagues, sampleStandings, sampleSurvival } from "@/lib/data/leagues";
import { season } from "@/lib/data/season";
import { Badge, GlassCard, LiveChip } from "@/components/hud/primitives";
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
      {l.type === "survival" ? (
        <SurvivalBoard lang={lang} t={t.fpl} />
      ) : (
        <div className="mt-6">
          <StandingsTable rows={rows} labels={{ rank: t.fpl.rank, team: t.fpl.team, gw: t.fpl.gwPts, total: t.fpl.total }} />
        </div>
      )}
      <p className="mt-3 font-mono text-xs text-low">
        {t.fpl.lastUpdated}: {formatDate(season.lastSyncedAt, lang, true)} NPT · sample data
      </p>
    </div>
  );
}

function SurvivalBoard({ lang, t }: { lang: "en" | "ne"; t: ReturnType<typeof getDictionary>["fpl"] }) {
  const { alive, eliminated, startCount } = sampleSurvival(season.currentGw);
  const n = (v: number) => formatNumber(v, lang);
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <section>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-pitch">{t.alive}</h2>
          <span className="font-mono text-sm text-mid"><span className="text-2xl font-semibold text-hi">{n(alive.length)}</span> {t.survivorsLeft} {n(startCount)}</span>
        </div>
        <p className="mt-1 text-sm text-mid">{t.survivalHow}</p>
        <GlassCard className="mt-3 divide-y divide-white/5">
          {alive.map((r, i) => {
            const danger = i === alive.length - 1;
            return (
              <div key={r.fplEntryId} className={`flex items-center gap-3 px-4 py-3 ${danger ? "bg-danger/[0.07]" : ""}`}>
                <span className={`size-2 rounded-full ${danger ? "bg-danger" : "bg-pitch animate-live"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{r.team}</div>
                  <div className="truncate text-xs text-mid">{r.manager}</div>
                </div>
                {danger && <Badge tone="danger">{lang === "ne" ? "खतरामा" : "Drop zone"}</Badge>}
                <span className="w-12 text-right font-mono text-lg font-semibold tabular text-cyan">{n(r.gwPoints)}</span>
              </div>
            );
          })}
        </GlassCard>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold text-mid">{t.eliminated}</h2>
        <GlassCard className="mt-3 divide-y divide-white/5 opacity-80">
          {eliminated.map((r) => (
            <div key={r.fplEntryId} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-mid line-through decoration-danger/60">{r.team}</div>
                <div className="truncate text-xs text-low">{r.manager}</div>
              </div>
              <span className="font-mono text-xs text-danger">{t.outIn} {n(r.outGw ?? 0)}</span>
            </div>
          ))}
        </GlassCard>
      </section>
    </div>
  );
}
