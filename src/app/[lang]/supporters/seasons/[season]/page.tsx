import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { fairPlay, getClub, getSeason, goldenBoot, goldenGlove, groupTable, seasonMatches, seasons } from "@/lib/data/supporters";
import { Badge, GlassCard, SectionHead, cx } from "@/components/hud/primitives";
import { Bracket, Crest, GroupTable, MatchRow } from "@/components/supporters/ui";

export function generateStaticParams() {
  return locales.flatMap((lang) => seasons.filter((s) => s.status === "completed").map((s) => ({ lang, season: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/supporters/seasons/[season]">): Promise<Metadata> {
  const { lang, season } = await params;
  const s = getSeason(season);
  return s && hasLocale(lang) ? { title: s.name[lang] } : {};
}

export default async function SeasonPage({ params }: PageProps<"/[lang]/supporters/seasons/[season]">) {
  const { lang, season } = await params;
  const se = getSeason(season);
  if (!hasLocale(lang) || !se) notFound();
  const t = getDictionary(lang);
  const s = t.supporters;
  const n = (v: number) => formatNumber(v, lang);
  const ms = seasonMatches(se.slug);
  const semis = ms.filter((m) => m.stage === "semi");
  const final = ms.find((m) => m.stage === "final");
  const third = ms.find((m) => m.stage === "third");
  const boot = goldenBoot(se.slug, 8);
  const glove = goldenGlove(se.slug).slice(0, 5);
  const fair = fairPlay(se.slug).slice(0, 5);

  return (
    <div className="py-10">
      <Link href={`/${lang}/supporters`} className="text-sm text-cyan hover:underline">← {s.title}</Link>
      <div className="mt-4 flex flex-wrap gap-2"><Badge tone="gold">{s.completed}</Badge><Badge>{formatDate(se.startsAt, lang)} – {se.endsAt ? formatDate(se.endsAt, lang) : ""}</Badge></div>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">{se.name[lang]}</h1>
      <p className="mt-2 text-mid">{se.format[lang]} · {se.venue[lang]}</p>

      <section className="mt-10">
        <SectionHead title={s.knockout} />
        <Bracket semis={semis} final={final} lang={lang} t={t} />
        {third && <div className="mt-4 max-w-sm"><MatchRow m={third} lang={lang} t={t} showScorers={false} /></div>}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">{s.goldenBoot} · {s.goldenGlove} · {s.fairPlay}</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <GlassCard className="p-5">
            <div className="hud-label text-gold">{s.goldenBoot}</div>
            <ol className="mt-3 space-y-2">
              {boot.map((b, i) => (
                <li key={b.player.id} className={cx("flex items-center gap-3 rounded-lg px-2 py-1.5", i === 0 && "bg-gold/[0.08]")}>
                  <span className={cx("w-4 font-mono text-xs", i === 0 ? "text-gold" : "text-low")}>{n(i + 1)}</span>
                  <Crest slug={b.player.club} size={24} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{b.player.name}</span>
                    <span className="block truncate text-[11px] text-low">{getClub(b.player.club)?.short} · #{n(b.player.no)}</span>
                  </span>
                  <span className={cx("font-mono text-lg font-semibold tabular", i === 0 ? "text-gold" : "")}>{n(b.goals)}</span>
                </li>
              ))}
            </ol>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="hud-label text-cyan">{s.goldenGlove}</div>
            <ol className="mt-3 space-y-2">
              {glove.map((g, i) => (
                <li key={g.player.id} className={cx("flex items-center gap-3 rounded-lg px-2 py-1.5", i === 0 && "bg-cyan/[0.08]")}>
                  <span className="w-4 font-mono text-xs text-low">{n(i + 1)}</span>
                  <Crest slug={g.player.club} size={24} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{g.player.name}</span>
                    <span className="block text-[11px] text-low">{n(g.conceded)} {s.conceded} · {n(g.played)} {s.matches}</span>
                  </span>
                  <span className="font-mono text-sm tabular text-cyan">{g.perMatch.toFixed(2)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[11px] text-low">{s.conceded} {s.perMatch}</p>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="hud-label text-pitch">{s.fairPlay}</div>
            <ol className="mt-3 space-y-2">
              {fair.map((f, i) => (
                <li key={f.club} className={cx("flex items-center gap-3 rounded-lg px-2 py-1.5", i === 0 && "bg-pitch/[0.08]")}>
                  <span className="w-4 font-mono text-xs text-low">{n(i + 1)}</span>
                  <Crest slug={f.club} size={24} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{getClub(f.club)?.name}</span>
                  <span className="flex items-center gap-1 font-mono text-xs">
                    <span className="inline-block h-3.5 w-2.5 rounded-[2px] bg-gold" aria-label="yellow cards" />{n(f.yellow)}
                    <span className="ml-1.5 inline-block h-3.5 w-2.5 rounded-[2px] bg-danger" aria-label="red cards" />{n(f.red)}
                  </span>
                </li>
              ))}
            </ol>
          </GlassCard>
        </div>
      </section>

      {se.groups && (
        <section className="mt-12">
          <SectionHead title={s.groups} />
          <div className="grid gap-4 lg:grid-cols-2">
            {(["A", "B"] as const).map((g) => (
              <div key={g}>
                <div className="hud-label mb-2">{s.group} {g}</div>
                <GroupTable rows={groupTable(se.slug, g)} lang={lang} t={t} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <SectionHead title={s.results} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...ms].reverse().map((m) => <MatchRow key={m.id} m={m} lang={lang} t={t} />)}
        </div>
      </section>
      <p className="mt-6 font-mono text-xs text-low">{s.sample}</p>
    </div>
  );
}
