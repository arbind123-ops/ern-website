import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { clubs, getClub, goldenBoot, seasonMatches, seasons } from "@/lib/data/supporters";
import { Badge, ButtonLink, GlassCard, SectionHead } from "@/components/hud/primitives";
import { Crest, MatchRow, Trophy } from "@/components/supporters/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/supporters">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).supporters.title } : {};
}

/** Supporters League hub (SUP-01, SUP-05..07). Season 1 is complete; Season 2 is next. */
export default async function Supporters({ params }: PageProps<"/[lang]/supporters">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const s = t.supporters;
  const done = seasons.filter((x) => x.status === "completed").sort((a, b) => b.number - a.number);
  const latest = done[0];
  const next = seasons.find((x) => x.status !== "completed");
  const champ = latest?.champion ? getClub(latest.champion) : undefined;
  const boot = latest ? goldenBoot(latest.slug, 1)[0] : undefined;
  const final = latest ? seasonMatches(latest.slug).find((m) => m.stage === "final") : undefined;

  return (
    <div className="py-10">
      <div className="hud-label text-cyan">{s.kicker}</div>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">{s.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-mid">{s.body}</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {latest && champ && (
          <GlassCard className="corner-brackets relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full opacity-40 blur-3xl" style={{ background: champ.colors[0] }} />
            <div className="relative flex flex-wrap items-center gap-2"><Badge tone="gold">{s.champion}</Badge><Badge>{latest.name[lang]}</Badge></div>
            <div className="relative mt-5 flex items-center gap-4">
              <Trophy size={56} />
              <div>
                <div className="font-display text-3xl font-bold leading-tight text-balance">{champ.name}</div>
                {latest.runnerUp && <div className="mt-1 text-sm text-mid">{s.runnerUp}: {getClub(latest.runnerUp)?.name}</div>}
              </div>
            </div>
            <div className="relative mt-6 grid gap-4 sm:grid-cols-2">
              {final && <MatchRow m={final} lang={lang} t={t} showScorers={false} />}
              {boot && (
                <div className="glass p-4">
                  <div className="hud-label">{s.goldenBootWinner}</div>
                  <div className="mt-3 flex items-center gap-3">
                    <Crest slug={boot.player.club} size={32} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{boot.player.name}</div>
                      <div className="truncate text-xs text-mid">{getClub(boot.player.club)?.name}</div>
                    </div>
                    <div className="font-display text-3xl font-bold tabular text-gold">{formatNumber(boot.goals, lang)}</div>
                  </div>
                </div>
              )}
            </div>
            <ButtonLink href={`/${lang}/supporters/seasons/${latest.slug}`} variant="outline" className="relative mt-6">{s.viewSeason} →</ButtonLink>
          </GlassCard>
        )}

        {next && (
          <GlassCard className="flex flex-col p-6">
            <div className="flex items-center gap-2"><Badge tone="cyan">{s.nextSeason}</Badge><Badge tone="pitch">{s.registration}</Badge></div>
            <h2 className="mt-4 font-display text-2xl font-semibold">{next.name[lang]}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-mid">{s.kickoff}</dt><dd className="font-mono">{formatDate(next.startsAt, lang)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-mid">{s.venue}</dt><dd className="text-right">{next.venue[lang]}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-mid">{s.format}</dt><dd className="text-right">{next.format[lang]}</dd></div>
            </dl>
            <div className="mt-6 rounded-xl border border-crimson/30 bg-crimson/[0.06] p-4">
              <div className="font-semibold">{s.clubInterest}</div>
              <p className="mt-1 text-sm text-mid">{s.regBody}</p>
              {next.entryFeePaisa ? <p className="mt-2 font-mono text-sm text-crimson">{s.entryFee}: {formatNpr(next.entryFeePaisa, lang)}</p> : null}
              <ButtonLink href={`/${lang}/supporters/register`} className="mt-4 w-full">{s.regCta} →</ButtonLink>
            </div>
          </GlassCard>
        )}
      </div>

      <section className="mt-12">
        <SectionHead title={s.clubs} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {clubs.map((c) => (
            <Link key={c.slug} href={`/${lang}/supporters/clubs/${c.slug}`} className="glass glass-hover flex items-center gap-3 p-4">
              <Crest slug={c.slug} size={40} />
              <span className="min-w-0 text-sm font-medium leading-snug">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <SectionHead title={s.seasons} />
        <div className="grid gap-3 md:grid-cols-2">
          {seasons.map((x) => (
            <Link key={x.slug} href={x.status === "completed" ? `/${lang}/supporters/seasons/${x.slug}` : `/${lang}/supporters/register`} className="glass glass-hover flex items-center justify-between gap-4 p-5">
              <div>
                <div className="font-display text-lg font-semibold">{x.name[lang]}</div>
                <div className="mt-1 text-sm text-mid">{x.format[lang]}</div>
              </div>
              <Badge tone={x.status === "completed" ? "gold" : "cyan"}>{x.status === "completed" ? s.completed : s.registration}</Badge>
            </Link>
          ))}
        </div>
      </section>
      <p className="mt-6 font-mono text-xs text-low">{s.sample}</p>
    </div>
  );
}
