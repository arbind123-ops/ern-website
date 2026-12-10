import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/format";
import { leagues } from "@/lib/data/leagues";
import { season } from "@/lib/data/season";
import { LeagueCard } from "@/components/fpl/LeagueCard";
import { GlassCard, LiveChip } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/fpl">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).fpl.hubTitle } : {};
}

export default async function FplHub({ params }: PageProps<"/[lang]/fpl">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <div className="py-10">
      <div className="flex flex-wrap items-center gap-3">
        <span className="hud-label">{t.fpl.season} {season.label}</span>
        <LiveChip label={`${t.ticker.gw} ${formatNumber(season.currentGw, lang)} · ${t.ticker.live}`} />
      </div>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{t.fpl.hubTitle}</h1>
      <p className="mt-3 max-w-2xl text-lg text-mid">{t.fpl.hubBody}</p>

      <GlassCard className="mt-8 p-5">
        <div className="hud-label mb-4">{t.fpl.howItWorks}</div>
        <ol className="grid gap-4 md:grid-cols-3">
          {t.fpl.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-crimson/40 bg-crimson/10 font-mono text-sm font-semibold text-crimson">{formatNumber(i + 1, lang)}</span>
              <span className="text-sm text-mid">{s}</span>
            </li>
          ))}
        </ol>
      </GlassCard>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {leagues.map((l) => <LeagueCard key={l.slug} league={l} lang={lang} t={t} />)}
      </div>
    </div>
  );
}
