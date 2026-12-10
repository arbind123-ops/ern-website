"use client";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/config";
import { sessionActions, useSession } from "@/lib/account/session";
import { Badge, ButtonLink, GlassCard } from "@/components/hud/primitives";
import { SignUpForm } from "./SignUpForm";
import { formatNprClient } from "./money";

type T = { account: Dictionary["account"]; fpl: Dictionary["fpl"]; common: Dictionary["common"] };

export function AccountView({ lang, t }: { lang: Locale; t: T }) {
  const { user, entries, clubs } = useSession();
  const a = t.account;
  if (!user) {
    return (
      <div className="mx-auto max-w-md">
        <GlassCard className="corner-brackets p-6"><SignUpForm t={a} /></GlassCard>
      </div>
    );
  }
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="hud-label text-cyan">{a.title}</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{a.welcome}, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 font-mono text-sm text-mid">{user.phone}{user.email ? ` · ${user.email}` : ""}</p>
        </div>
        <button onClick={() => sessionActions.signOut()} className="h-10 rounded-lg border border-stroke px-4 text-sm text-mid hover:text-hi">{a.signOut}</button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-semibold">{a.myLeagues}</h2>
          <div className="mt-3 space-y-3">
            {entries.length === 0 && (
              <GlassCard className="flex items-center justify-between gap-4 p-5"><span className="text-sm text-mid">{a.noEntries}</span><ButtonLink href={`/${lang}/fpl`} variant="outline">{a.browseLeagues}</ButtonLink></GlassCard>
            )}
            {entries.map((e) => (
              <GlassCard key={e.league + e.teamId} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{e.leagueName}</div>
                    <div className="text-sm text-mid">{e.teamName} · ID {e.teamId}</div>
                  </div>
                  <Badge tone={e.status === "joined" ? "pitch" : "gold"}>{e.status === "joined" ? a.joined : a.pendingJoin}</Badge>
                </div>
                {e.status === "paid_pending_join" && e.code && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a href={`https://fantasy.premierleague.com/leagues/auto-join/${e.code}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center rounded-lg bg-crimson px-4 text-sm font-semibold text-white hover:bg-crimson-deep">{t.fpl.joinOneTap} ↗</a>
                    <button onClick={() => sessionActions.markJoined(e.league, e.teamId)} className="h-10 rounded-lg border border-stroke px-3 text-sm text-mid hover:text-hi">{t.fpl.joinedConfirm}</button>
                  </div>
                )}
                <div className="mt-3 font-mono text-[11px] text-low">{t.fpl.receipt} {e.receipt} · {formatNprClient(e.amountPaisa, lang)} · {e.gatewayRef}</div>
              </GlassCard>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold">{a.myClubs}</h2>
          <div className="mt-3 space-y-3">
            {clubs.length === 0 && (
              <GlassCard className="flex items-center justify-between gap-4 p-5"><span className="text-sm text-mid">{a.noClubs}</span><ButtonLink href={`/${lang}/supporters/register`} variant="outline">{a.registerClub}</ButtonLink></GlassCard>
            )}
            {clubs.map((c) => (
              <GlassCard key={c.season + c.club} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">{c.clubName}</div>
                    <div className="text-sm text-mid">{c.players.length} {a.players}</div>
                  </div>
                  <Badge tone={c.status === "approved" ? "pitch" : "gold"}>{c.status === "approved" ? a.approved : a.pendingVerification}</Badge>
                </div>
                <div className="mt-3 font-mono text-[11px] text-low">{t.fpl.receipt} {c.receipt} · {formatNprClient(c.amountPaisa, lang)} · {c.gatewayRef}</div>
              </GlassCard>
            ))}
          </div>
        </section>
      </div>
      <p className="mt-6 font-mono text-xs text-gold">{t.common.mock}</p>
    </div>
  );
}
