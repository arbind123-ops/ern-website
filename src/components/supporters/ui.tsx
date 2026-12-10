import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { getClub, getPlayer, type Match, type TableRow } from "@/lib/data/supporters";
import { cx } from "@/components/hud/primitives";

/** Club crest placeholder: club colours + short code. [A] Replace with each club's own logo. */
export function Crest({ slug, size = 36 }: { slug: string; size?: number }) {
  const c = getClub(slug);
  if (!c) return null;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg font-mono font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.3, background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.25), 0 0 16px -6px ${c.colors[0]}` }}
      aria-hidden
    >
      {c.short}
    </span>
  );
}

export function ClubName({ slug, lang, short }: { slug: string; lang: Locale; short?: boolean }) {
  const c = getClub(slug);
  if (!c) return null;
  return (
    <Link href={`/${lang}/supporters/clubs/${slug}`} className="hover:text-white hover:underline underline-offset-4">
      {short ? c.short : c.name}
    </Link>
  );
}

export function MatchRow({ m, lang, t, showScorers = true }: { m: Match; lang: Locale; t: Dictionary; showScorers?: boolean }) {
  const homeWin = m.homeGoals > m.awayGoals || (m.penalties && m.penalties[0] > m.penalties[1]);
  const awayWin = m.awayGoals > m.homeGoals || (m.penalties && m.penalties[1] > m.penalties[0]);
  const scorers = (club: string) =>
    m.events.filter((e) => e.type === "goal" && getPlayer(e.player)?.club === club).map((e) => `${getPlayer(e.player)!.name.split(" ")[0]} ${formatNumber(e.minute, lang)}′`);
  const stageLabel = m.stage === "group" ? `${t.supporters.group} ${m.group}` : t.supporters[m.stage];
  return (
    <div className="glass p-4">
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-low">
        <span className={m.stage === "final" ? "text-gold" : ""}>{stageLabel}</span>
        <span>{formatDate(m.kickoff, lang)}</span>
      </div>
      {[
        { club: m.home, goals: m.homeGoals, win: homeWin, pen: m.penalties?.[0] },
        { club: m.away, goals: m.awayGoals, win: awayWin, pen: m.penalties?.[1] },
      ].map((side) => (
        <div key={side.club} className="flex items-center gap-3 py-1">
          <Crest slug={side.club} size={28} />
          <span className={cx("flex-1 truncate text-sm", side.win ? "font-semibold text-hi" : "text-mid")}>
            <ClubName slug={side.club} lang={lang} />
          </span>
          {side.pen !== undefined && <span className="font-mono text-xs text-low">({formatNumber(side.pen, lang)})</span>}
          <span className={cx("w-6 text-right font-mono text-lg font-semibold tabular", side.win ? "text-hi" : "text-mid")}>{formatNumber(side.goals, lang)}</span>
        </div>
      ))}
      {showScorers && (m.homeGoals + m.awayGoals > 0) && (
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-stroke pt-2 text-[11px] leading-relaxed text-low">
          <div>{scorers(m.home).join(", ")}</div>
          <div className="text-right">{scorers(m.away).join(", ")}</div>
        </div>
      )}
    </div>
  );
}

export function GroupTable({ rows, lang, t, qualify = 2 }: { rows: TableRow[]; lang: Locale; t: Dictionary; qualify?: number }) {
  const s = t.supporters;
  const n = (v: number) => formatNumber(v, lang);
  return (
    <div className="glass overflow-x-auto">
      <table className="w-full min-w-[420px] text-sm">
        <thead>
          <tr className="border-b border-stroke text-right">
            <th scope="col" className="hud-label px-4 py-3 text-left">{s.clubs}</th>
            {[s.p, s.w, s.d, s.l, s.gd, s.pts].map((h) => <th key={h} scope="col" className="hud-label w-10 px-2 py-3">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.club} className={cx("border-b border-white/5 text-right last:border-0", i < qualify && "bg-gradient-to-r from-pitch/[0.07] to-transparent")}>
              <td className="px-4 py-2.5 text-left">
                <div className="flex items-center gap-3">
                  <span className={cx("w-3 font-mono text-xs", i < qualify ? "text-pitch" : "text-low")}>{n(i + 1)}</span>
                  <Crest slug={r.club} size={24} />
                  <span className="truncate font-medium"><ClubName slug={r.club} lang={lang} /></span>
                </div>
              </td>
              <td className="px-2 font-mono tabular text-mid">{n(r.p)}</td>
              <td className="px-2 font-mono tabular text-mid">{n(r.w)}</td>
              <td className="px-2 font-mono tabular text-mid">{n(r.d)}</td>
              <td className="px-2 font-mono tabular text-mid">{n(r.l)}</td>
              <td className="px-2 font-mono tabular text-mid">{r.gf - r.ga > 0 ? "+" : ""}{n(r.gf - r.ga)}</td>
              <td className="px-2 pr-4 font-mono font-semibold tabular text-hi">{n(r.pts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const bracketWinner = (m: Match) =>
  m.homeGoals > m.awayGoals || (m.penalties && m.penalties[0] > m.penalties[1]) ? m.home : m.away;

function BracketSlot({ m, champ, lang }: { m: Match; champ?: string; lang: Locale }) {
    const w = bracketWinner(m);
    return (
      <div className="glass w-64 overflow-hidden">
        {[
          [m.home, m.homeGoals, m.penalties?.[0]] as const,
          [m.away, m.awayGoals, m.penalties?.[1]] as const,
        ].map(([club, g, p]) => (
          <div key={club} className={cx("flex items-center gap-2 border-b border-white/5 px-3 py-2 last:border-0", club === w && "bg-white/[0.03]")}>
            <Crest slug={club} size={22} />
            <span className={cx("flex-1 truncate text-sm", club === w ? "font-semibold" : "text-mid", club === champ && "text-gold")}>{getClub(club)?.name}</span>
            {p !== undefined && <span className="font-mono text-[11px] text-low">({formatNumber(p, lang)})</span>}
            <span className="font-mono text-sm font-semibold tabular">{formatNumber(g, lang)}</span>
          </div>
        ))}
      </div>
    );
  }

/** Knockout bracket: semis -> final, winner path in gold (PRD 5.4). Scrolls sideways on phones. */
export function Bracket({ semis, final, lang, t }: { semis: Match[]; final?: Match; lang: Locale; t: Dictionary }) {
  const winner = bracketWinner;
  const champ = final ? winner(final) : undefined;
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max items-center gap-0">
        <div className="flex flex-col gap-10">
          <div className="hud-label">{t.supporters.semi}</div>
          {semis.map((m) => <BracketSlot key={m.id} m={m} champ={champ} lang={lang} />)}
        </div>
        {/* connectors */}
        <svg width="56" height="220" viewBox="0 0 56 220" className="mt-8 shrink-0" aria-hidden>
          <path d="M0 45 H28 V110 H56" fill="none" stroke={champ && semis[0] && winner(semis[0]) === champ ? "#ffc83d" : "rgba(255,255,255,.15)"} strokeWidth="1.5" />
          <path d="M0 175 H28 V110" fill="none" stroke={champ && semis[1] && winner(semis[1]) === champ ? "#ffc83d" : "rgba(255,255,255,.15)"} strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col gap-3">
          <div className="hud-label text-gold">{t.supporters.final}</div>
          {final && <BracketSlot m={final} champ={champ} lang={lang} />}
        </div>
        {champ && (
          <>
            <svg width="40" height="20" viewBox="0 0 40 20" className="mt-8 shrink-0" aria-hidden><path d="M0 10 H40" stroke="#ffc83d" strokeWidth="1.5" /></svg>
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-gold/40 bg-gold/[0.08] px-5 py-4 text-center shadow-[0_0_32px_-8px_rgba(255,200,61,.6)]">
              <Trophy />
              <div className="hud-label mt-2 text-gold">{t.supporters.champion}</div>
              <div className="mt-1 max-w-40 font-display font-semibold leading-tight">{getClub(champ)?.name}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Trophy({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset="1" stopColor="#c98a00" /></linearGradient></defs>
      <path d="M14 6h20v10a10 10 0 0 1-20 0Z" fill="url(#tg)" />
      <path d="M14 9H7a6 6 0 0 0 7 8M34 9h7a6 6 0 0 1-7 8" fill="none" stroke="#ffc83d" strokeWidth="2.5" />
      <path d="M21 26h6v7h-6z" fill="#c98a00" />
      <path d="M15 34h18l2 8H13z" fill="url(#tg)" />
      <path d="M18 9v6" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
