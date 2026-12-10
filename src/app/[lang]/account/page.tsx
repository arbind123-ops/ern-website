import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { formatNpr } from "@/lib/i18n/format";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { signOutAction } from "@/server/auth/actions";
import { Badge, ButtonLink, GlassCard } from "@/components/hud/primitives";
import { SignUpForm } from "@/components/account/SignUpForm";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).account.title, robots: { index: false } } : {};
}

export default async function Account({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <div className="py-10">
      <Suspense fallback={<GlassCard className="mx-auto h-96 max-w-md animate-pulse" />}>
        <AccountBody lang={lang} />
      </Suspense>
    </div>
  );
}

const entryTone = { PENDING_PAYMENT: "neutral", PAID: "gold", JOINED: "pitch", ELIMINATED: "danger", REMOVED: "danger" } as const;
const squadTone = { PENDING_PAYMENT: "neutral", PENDING_VERIFICATION: "gold", APPROVED: "pitch", REJECTED: "danger" } as const;

async function AccountBody({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const a = t.account;
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <GlassCard className="corner-brackets p-6"><SignUpForm t={a} lang={lang} /></GlassCard>
      </div>
    );
  }
  const [entries, squads] = await Promise.all([
    db.leagueEntry.findMany({ where: { userId: user.id, status: { not: "REMOVED" } }, include: { league: true, fplTeam: true, order: true }, orderBy: { createdAt: "desc" } }),
    db.tournamentTeam.findMany({ where: { adminUserId: user.id }, include: { club: true, tournament: true, order: true, _count: { select: { roster: true } } }, orderBy: { createdAt: "desc" } }),
  ]);
  const entryLabel = { PENDING_PAYMENT: a.unpaid, PAID: a.pendingJoin, JOINED: a.joined, ELIMINATED: t.fpl.eliminated, REMOVED: "" };
  const squadLabel = { PENDING_PAYMENT: a.unpaid, PENDING_VERIFICATION: a.pendingVerification, APPROVED: a.approved, REJECTED: a.rejected };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="hud-label text-cyan">{a.title}</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{a.welcome}, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 font-mono text-sm text-mid">{user.phone}{user.email ? ` · ${user.email}` : ""}</p>
        </div>
        <form action={signOutAction}><button className="h-10 rounded-lg border border-stroke px-4 text-sm text-mid hover:text-hi">{a.signOut}</button></form>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-semibold">{a.myLeagues}</h2>
          <div className="mt-3 space-y-3">
            {entries.length === 0 && (
              <GlassCard className="flex items-center justify-between gap-4 p-5"><span className="text-sm text-mid">{a.noEntries}</span><ButtonLink href={`/${lang}/fpl`} variant="outline">{a.browseLeagues}</ButtonLink></GlassCard>
            )}
            {entries.map((e) => (
              <GlassCard key={e.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{lang === "ne" ? e.league.nameNe : e.league.nameEn}</div>
                    <div className="text-sm text-mid">{e.fplTeam.teamName} · ID {e.fplTeam.fplEntryId}</div>
                  </div>
                  <Badge tone={entryTone[e.status]}>{e.status === "ELIMINATED" ? `${entryLabel.ELIMINATED} · GW${e.eliminatedGw}` : entryLabel[e.status]}</Badge>
                </div>
                {e.status === "PAID" && e.league.joinCode && (
                  <a href={`https://fantasy.premierleague.com/leagues/auto-join/${e.league.joinCode}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-10 items-center rounded-lg bg-crimson px-4 text-sm font-semibold text-white hover:bg-crimson-deep">{t.fpl.joinOneTap} ↗</a>
                )}
                {e.status === "PENDING_PAYMENT" && <ButtonLink href={`/${lang}/fpl/leagues/${e.league.slug}`} variant="outline" className="mt-4">{t.fpl.pay}</ButtonLink>}
                {e.order?.receiptNo && <div className="mt-3 font-mono text-[11px] text-low">{t.fpl.receipt} {e.order.receiptNo} · {formatNpr(e.order.totalPaisa, lang)}</div>}
              </GlassCard>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold">{a.myClubs}</h2>
          <div className="mt-3 space-y-3">
            {squads.length === 0 && (
              <GlassCard className="flex items-center justify-between gap-4 p-5"><span className="text-sm text-mid">{a.noClubs}</span><ButtonLink href={`/${lang}/supporters/register`} variant="outline">{a.registerClub}</ButtonLink></GlassCard>
            )}
            {squads.map((s) => (
              <GlassCard key={s.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{s.club.name}</div>
                    <div className="text-sm text-mid">{lang === "ne" ? s.tournament.nameNe : s.tournament.nameEn} · {s._count.roster} {a.players}</div>
                  </div>
                  <Badge tone={squadTone[s.status]}>{squadLabel[s.status]}</Badge>
                </div>
                {s.order?.receiptNo && <div className="mt-3 font-mono text-[11px] text-low">{t.fpl.receipt} {s.order.receiptNo} · {formatNpr(s.order.totalPaisa, lang)}</div>}
              </GlassCard>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
