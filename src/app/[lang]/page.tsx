import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { season } from "@/lib/data/season";
import { leagues } from "@/lib/data/leagues";
import { articles } from "@/lib/data/news";
import { fundTotals } from "@/lib/data/fund";
import { Badge, ButtonLink, GlassCard, LiveChip, Meter, SectionHead } from "@/components/hud/primitives";
import { Countdown } from "@/components/hud/Countdown";
import { PitchScene } from "@/components/hud/PitchScene";
import { LeagueCard } from "@/components/fpl/LeagueCard";
import { getClub, goldenBoot, seasonMatches, seasons } from "@/lib/data/supporters";
import { Crest, MatchRow, Trophy } from "@/components/supporters/ui";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const s1 = seasons.find((x) => x.status === "completed");
  const champ = s1?.champion ? getClub(s1.champion) : undefined;
  const s1Final = s1 ? seasonMatches(s1.slug).find((m) => m.stage === "final") : undefined;
  const s1Boot = s1 ? goldenBoot(s1.slug, 1)[0] : undefined;
  const nextSeason = seasons.find((x) => x.status !== "completed");
  const cdLabels: [string, string, string, string] = lang === "ne" ? ["दिन", "घण्टा", "मिनेट", "सेकेन्ड"] : ["days", "hrs", "min", "sec"];

  return (
    <>
      {/* HERO */}
      <section className="grid items-center gap-8 pb-10 pt-8 md:pt-14 lg:grid-cols-[1.05fr_1fr]">
        <div className="animate-rise">
          <div className="hud-label text-cyan">{t.home.heroKicker}</div>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,5.5vw,3.5rem)] font-bold leading-[1.05] tracking-tight text-balance">
            {t.home.heroTitle}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-mid">{t.home.heroBody}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href={`/${lang}/fpl`} size="lg">{t.home.ctaJoin}</ButtonLink>
            <ButtonLink href={`/${lang}/fpl/standings/ramailo-500`} size="lg" variant="outline">{t.home.ctaStandings}</ButtonLink>
          </div>
        </div>

        {/* Live GW card over the floodlit pitch */}
        <div className="relative min-h-[360px] overflow-hidden rounded-3xl border border-stroke">
          <PitchScene className="absolute inset-0 size-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-transparent" />
          <GlassCard className="corner-brackets absolute inset-x-4 bottom-4 p-5 sm:inset-x-6 sm:bottom-6">
            <div className="flex items-center justify-between">
              <div className="hud-label">{t.ticker.gw} {formatNumber(season.currentGw, lang)} · {t.home.yourGw}</div>
              <LiveChip label={t.ticker.live} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <div className="text-xs text-mid">{t.home.topManager}</div>
                <div className="mt-1 font-display text-2xl font-bold tabular text-gold">{formatNumber(season.topManager.points, lang)}</div>
                <div className="truncate text-xs text-mid">{season.topManager.name}</div>
              </div>
              <div>
                <div className="text-xs text-mid">{t.home.avgPoints}</div>
                <div className="mt-1 font-display text-2xl font-bold tabular text-cyan">{formatNumber(season.ernAverage, lang)}</div>
              </div>
              <div>
                <div className="text-xs text-mid">{t.home.entrants}</div>
                <div className="mt-1 font-display text-2xl font-bold tabular">{formatNumber(season.paidEntrants, lang)}</div>
              </div>
            </div>
            <div className="mt-5 border-t border-stroke pt-4">
              <div className="hud-label mb-2">{t.home.nextDeadline}</div>
              <Countdown to={season.nextDeadline} locale={lang} labels={cdLabels} />
            </div>
          </GlassCard>
        </div>
      </section>

      {/* LEAGUES */}
      <section className="py-8">
        <SectionHead title={t.home.leagues} href={`/${lang}/fpl`} linkLabel={t.home.allLeagues} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leagues.filter((l) => l.feePaisa > 0).map((l) => (
            <LeagueCard key={l.slug} league={l} lang={lang} t={t} />
          ))}
        </div>
      </section>

      {/* SUPPORTERS LEAGUE */}
      {s1 && champ && (
        <section className="py-8">
          <SectionHead kicker={t.supporters.kicker} title={t.supporters.title} href={`/${lang}/supporters`} linkLabel={t.supporters.viewSeason} />
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
            <GlassCard className="relative flex items-center gap-4 overflow-hidden p-5">
              <div className="pointer-events-none absolute -left-10 -top-10 size-48 rounded-full opacity-30 blur-3xl" style={{ background: champ.colors[0] }} />
              <Trophy size={52} />
              <div className="relative min-w-0">
                <div className="hud-label text-gold">{t.supporters.champion} · {s1.name[lang].split("·").pop()?.trim()}</div>
                <div className="mt-1 font-display text-xl font-bold leading-tight">{champ.name}</div>
                {nextSeason && <div className="mt-2"><Badge tone="cyan">{nextSeason.name[lang].split("·").pop()?.trim()} · {t.supporters.registration}</Badge></div>}
              </div>
            </GlassCard>
            {s1Final && <MatchRow m={s1Final} lang={lang} t={t} showScorers={false} />}
            {s1Boot && (
              <GlassCard className="p-4">
                <div className="hud-label">{t.supporters.goldenBootWinner}</div>
                <div className="mt-3 flex items-center gap-3">
                  <Crest slug={s1Boot.player.club} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{s1Boot.player.name}</div>
                    <div className="truncate text-xs text-mid">{getClub(s1Boot.player.club)?.name}</div>
                  </div>
                  <div className="font-display text-3xl font-bold tabular text-gold">{formatNumber(s1Boot.goals, lang)}</div>
                </div>
              </GlassCard>
            )}
          </div>
        </section>
      )}

      {/* NEWS + FUND */}
      <section className="grid gap-6 py-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <SectionHead title={t.home.latestNews} href={`/${lang}/news`} linkLabel={t.home.allNews} />
          <div className="grid gap-4 sm:grid-cols-2">
            {articles.slice(0, 4).map((a) => (
              <Link key={a.slug} href={`/${lang}/news/${a.slug}`} className="glass glass-hover group block overflow-hidden">
                <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${a.hue}, transparent)` }} />
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <Badge>{t.news.categories[a.category]}</Badge>
                    <span className="font-mono text-[11px] text-low">{formatDate(a.publishedAt, lang)}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-white">{a.title[lang]}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-mid">{a.excerpt[lang]}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <SectionHead title={t.home.fundTitle} />
          <GlassCard className="p-5">
            <p className="text-sm text-mid">{t.home.fundBody}</p>
            <div className="mt-4 font-display text-4xl font-bold tabular text-gold">{formatNpr(fundTotals.raisedPaisa, lang)}</div>
            <div className="mt-1 text-xs text-mid">{t.impact.raised}</div>
            <div className="mt-4"><Meter value={fundTotals.raisedPaisa} max={fundTotals.milestonePaisa} tone="gold" /></div>
            <div className="mt-2 flex justify-between font-mono text-[11px] text-low">
              <span>{Math.round((fundTotals.raisedPaisa / fundTotals.milestonePaisa) * 100)}%</span>
              <span>{t.impact.milestone}: {formatNpr(fundTotals.milestonePaisa, lang)}</span>
            </div>
            <ButtonLink href={`/${lang}/impact`} variant="outline" className="mt-5 w-full">{t.home.fundCta}</ButtonLink>
          </GlassCard>
          <div className="grid grid-cols-2 gap-4">
            {[
              { title: t.home.showTitle, body: t.home.showBody, href: `/${lang}/soon/show` },
              { title: t.home.marketTitle, body: t.home.marketBody, href: `/${lang}/soon/market` },
            ].map((c) => (
              <Link key={c.title} href={c.href} className="glass glass-hover block p-4">
                <div className="font-display font-semibold">{c.title}</div>
                <p className="mt-1 text-xs text-mid">{c.body}</p>
                <div className="mt-3"><Badge tone="cyan">{t.home.comingPhase2}</Badge></div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
