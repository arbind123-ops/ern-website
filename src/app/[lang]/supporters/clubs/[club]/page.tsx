import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/format";
import { clubRecord, clubs, getClub, goldenBoot, seasons, squad } from "@/lib/data/supporters";
import { Badge, GlassCard, StatTile } from "@/components/hud/primitives";
import { Crest, MatchRow, Trophy } from "@/components/supporters/ui";

export function generateStaticParams() {
  return locales.flatMap((lang) => clubs.map((c) => ({ lang, club: c.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/supporters/clubs/[club]">): Promise<Metadata> {
  const { club } = await params;
  const c = getClub(club);
  return c ? { title: c.name } : {};
}

/** Club profile (SUP-01): crest, honours, season record, squad, matches. */
export default async function ClubPage({ params }: PageProps<"/[lang]/supporters/clubs/[club]">) {
  const { lang, club } = await params;
  const c = getClub(club);
  if (!hasLocale(lang) || !c) notFound();
  const t = getDictionary(lang);
  const s = t.supporters;
  const n = (v: number) => formatNumber(v, lang);
  const season = seasons.find((x) => x.status === "completed")!;
  const rec = clubRecord(season.slug, c.slug);
  const goals = new Map(goldenBoot(season.slug, 100).map((b) => [b.player.id, b.goals]));
  const titles = seasons.filter((x) => x.champion === c.slug);

  return (
    <div className="py-10">
      <Link href={`/${lang}/supporters`} className="text-sm text-cyan hover:underline">← {s.title}</Link>
      <div className="relative mt-6 overflow-hidden rounded-3xl border border-stroke p-6 sm:p-8" style={{ background: `linear-gradient(120deg, ${c.colors[0]}33, transparent 55%), linear-gradient(300deg, ${c.colors[1]}26, transparent 50%), var(--bg-surface)` }}>
        <div className="flex flex-wrap items-center gap-5">
          <Crest slug={c.slug} size={72} />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">{c.name}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {titles.map((x) => <Badge key={x.slug} tone="gold">{s.champion} · {x.name[lang].split("·").pop()?.trim()}</Badge>)}
              {season.runnerUp === c.slug && <Badge>{s.runnerUp} · {season.name[lang].split("·").pop()?.trim()}</Badge>}
            </div>
          </div>
          {titles.length > 0 && <div className="ml-auto"><Trophy size={56} /></div>}
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl font-semibold">{s.record} · {season.name[lang].split("·").pop()?.trim()}</h2>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
        <StatTile label={s.p} value={n(rec.played)} />
        <StatTile label={s.w} value={n(rec.w)} tone="pitch" />
        <StatTile label={s.d} value={n(rec.d)} />
        <StatTile label={s.l} value={n(rec.l)} tone="crimson" />
        <StatTile label={s.goals} value={n(rec.gf)} tone="gold" />
        <StatTile label={s.conceded} value={n(rec.ga)} tone="cyan" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <section>
          <h2 className="font-display text-2xl font-semibold">{s.squad}</h2>
          <GlassCard className="mt-4 divide-y divide-white/5">
            {squad(c.slug).map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-7 font-mono text-sm font-semibold tabular text-mid">{n(p.no)}</span>
                <span className="flex-1 text-sm font-medium">{p.name}</span>
                <Badge tone={p.pos === "GK" ? "cyan" : p.pos === "FWD" ? "crimson" : "neutral"}>{p.pos}</Badge>
                {goals.get(p.id) ? <span className="w-12 text-right font-mono text-sm tabular text-gold">{n(goals.get(p.id)!)} G</span> : <span className="w-12" />}
              </div>
            ))}
          </GlassCard>
        </section>
        <section>
          <h2 className="font-display text-2xl font-semibold">{s.matches}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {rec.matches.map((m) => <MatchRow key={m.id} m={m} lang={lang} t={t} />)}
          </div>
        </section>
      </div>
      <p className="mt-6 font-mono text-xs text-low">{s.sample}</p>
    </div>
  );
}
