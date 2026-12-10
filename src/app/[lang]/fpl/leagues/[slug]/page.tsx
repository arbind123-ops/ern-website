import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { getLeague, leagues } from "@/lib/data/leagues";
import { Badge, GlassCard, Meter } from "@/components/hud/primitives";
import { Suspense } from "react";
import { RegisterFlow } from "@/components/fpl/RegisterFlow";
import { getCurrentUser } from "@/server/auth/session";

export function generateStaticParams() {
  return locales.flatMap((lang) => leagues.map((l) => ({ lang, slug: l.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/fpl/leagues/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = getLeague(slug);
  return l && hasLocale(lang) ? { title: l.name[lang] } : {};
}

export default async function LeaguePage({ params }: PageProps<"/[lang]/fpl/leagues/[slug]">) {
  const { lang, slug } = await params;
  const l = getLeague(slug);
  if (!hasLocale(lang) || !l) notFound();
  const t = getDictionary(lang);
  return (
    <div className="grid gap-8 py-10 lg:grid-cols-[1fr_440px]">
      <div>
        <Link href={`/${lang}/fpl`} className="text-sm text-cyan hover:underline">← {t.fpl.hubTitle}</Link>
        <div className="mt-4 flex gap-2"><Badge tone={l.type === "survival" ? "gold" : "neutral"}>{l.type === "survival" ? t.fpl.typeSurvival : t.fpl.typeClassic}</Badge><Badge tone="cyan">{`FPL #${l.fplLeagueId}`}</Badge></div>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{l.name[lang]}</h1>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <GlassCard className="p-4">
            <div className="hud-label">{t.fpl.fee}</div>
            <div className="mt-1 font-display text-2xl font-bold tabular text-crimson">{l.feePaisa ? formatNpr(l.feePaisa, lang) : t.fpl.free}</div>
          </GlassCard>
          <GlassCard className="p-4">
            <div className="hud-label">{t.fpl.prizes}</div>
            <div className="mt-1 font-display text-2xl font-bold tabular text-gold">{l.prizePoolPaisa ? formatNpr(l.prizePoolPaisa, lang) : "–"}</div>
          </GlassCard>
          <GlassCard className="col-span-2 p-4 sm:col-span-1">
            <div className="hud-label">{t.fpl.capacity}</div>
            <div className="mt-1 font-mono text-lg tabular">{formatNumber(l.filled, lang)} / {formatNumber(l.capacity, lang)}</div>
            <div className="mt-2"><Meter value={l.filled} max={l.capacity} tone={l.accent} /></div>
          </GlassCard>
        </div>

        <GlassCard className="mt-6 p-5">
          <div className="hud-label">{t.fpl.prizes}</div>
          <p className="mt-2 font-mono text-sm text-gold">{l.prizeSplit[lang]}</p>
          <div className="hud-label mt-5">{t.fpl.rules}</div>
          <ul className="mt-2 space-y-2 text-sm text-mid">
            {l.rules.map((r, i) => <li key={i} className="flex gap-2"><span className="text-crimson">▸</span>{r[lang]}</li>)}
            <li className="flex gap-2"><span className="text-crimson">▸</span>{t.fpl.deadline}: {formatDate(l.closesAt, lang, true)} (NPT)</li>
          </ul>
          <Link href={`/${lang}/fpl/standings/${l.slug}`} className="mt-5 inline-block text-sm font-medium text-cyan hover:underline">{t.fpl.viewStandings} →</Link>
        </GlassCard>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <Suspense fallback={<GlassCard className="h-80 animate-pulse" />}>
          <RegisterBox lang={lang} league={{ slug: l.slug, name: l.name[lang], type: l.type, feePaisa: l.feePaisa, feeLabel: l.feePaisa ? formatNpr(l.feePaisa, lang) : t.fpl.free }} />
        </Suspense>
      </div>
    </div>
  );
}

async function RegisterBox({ lang, league }: { lang: "en" | "ne"; league: { slug: string; name: string; type: "classic" | "survival"; feePaisa: number; feeLabel: string } }) {
  const user = await getCurrentUser();
  const t = getDictionary(lang);
  return <RegisterFlow lang={lang} signedIn={!!user} league={league} t={t.fpl} ta={t.account} />;
}
