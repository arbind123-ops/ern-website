"use client";
import { useState, useTransition } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/config";
import type { Gateway } from "@/lib/payments/types";
import { startFplEntryAction } from "@/server/fpl/actions";
import { Button, GlassCard } from "@/components/hud/primitives";
import { SignUpForm } from "@/components/account/SignUpForm";
import { handOff } from "@/components/payments/handoff";

type Entry = { id: number; teamName: string; managerName: string; overallRank: number | null; source: "fpl" | "sample" };
type Step = { s: "id" } | { s: "confirm"; entry: Entry } | { s: "pay"; entry: Entry };
const NE = "०१२३४५६७८९";

/**
 * FPL league registration: account -> Team ID -> confirm team -> pay (FPL-02, FPL-03).
 * Payment is created and verified on the server; the gateway returns to
 * /api/payments/[gateway]/callback, which fulfils the order and shows /checkout/[orderId].
 */
export function RegisterFlow({ lang, signedIn, league, t, ta }: {
  lang: Locale;
  signedIn: boolean;
  league: { slug: string; name: string; type: "classic" | "survival"; feePaisa: number; feeLabel: string };
  t: Dictionary["fpl"];
  ta: Dictionary["account"];
}) {
  const [step, setStep] = useState<Step>({ s: "id" });
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [paying, startPaying] = useTransition();
  const n = (v: number | string) => (lang === "ne" ? String(v).replace(/\d/g, (d) => NE[+d]) : String(v));

  const errText: Record<string, string> = {
    not_found: t.errorNotFound, duplicate: t.errorDuplicate, invalid: t.errorInvalid,
    closed: t.errClosed, full: t.errFull, team_claimed: t.errClaimed, signin: t.needAccount,
  };

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const id = teamId.trim();
    if (!/^\d{1,9}$/.test(id)) return setError(t.errorInvalid);
    setBusy(true);
    try {
      const res = await fetch(`/api/fpl/entry/${id}?league=${league.slug}`);
      if (res.status === 404) return setError(t.errorNotFound);
      if (res.status === 409) return setError(t.errorDuplicate);
      if (!res.ok) return setError(t.errorInvalid);
      setStep({ s: "confirm", entry: await res.json() });
    } catch {
      setError(t.errorNotFound);
    } finally {
      setBusy(false);
    }
  }

  function pay(entry: Entry, gateway: Gateway) {
    setError(null);
    startPaying(async () => {
      const r = await startFplEntryAction({ leagueSlug: league.slug, fplEntryId: entry.id, gateway, locale: lang });
      if (!r.ok) return setError(errText[r.error] ?? t.errorInvalid);
      handOff(r.start);
    });
  }

  const stepIndex = !signedIn ? -1 : { id: 0, confirm: 1, pay: 2 }[step.s];

  return (
    <GlassCard className="corner-brackets p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="font-display text-lg font-semibold">{t.register}</div>
        <div className="font-mono text-sm text-crimson">{league.feeLabel}</div>
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Progress">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className={`h-1 rounded-full ${i <= stepIndex ? "bg-crimson shadow-[0_0_8px_#ff2d55]" : "bg-white/10"}`} />
        ))}
      </ol>

      <div className="mt-6" aria-live="polite">
        {!signedIn && (
          <div>
            <p className="mb-4 rounded-lg border border-cyan/25 bg-cyan/[0.06] px-3 py-2 text-sm text-cyan">{t.needAccount}</p>
            <SignUpForm t={ta} lang={lang} compact />
          </div>
        )}

        {signedIn && step.s === "id" && (
          <form onSubmit={check} noValidate>
            <label htmlFor="team-id" className="text-sm font-medium">{t.teamIdLabel}</label>
            <input
              id="team-id" inputMode="numeric" autoComplete="off" placeholder="1234567" value={teamId}
              onChange={(e) => setTeamId(e.target.value)} aria-invalid={!!error} aria-describedby="team-id-help team-id-err"
              className="mt-2 h-14 w-full rounded-xl border border-stroke bg-black/40 px-4 font-mono text-2xl tabular tracking-widest text-hi placeholder:text-low focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30"
            />
            <p id="team-id-help" className="mt-2 text-xs text-mid">{t.teamIdHelp}</p>
            {error && <p id="team-id-err" role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>{busy ? t.checking : t.check}</Button>
          </form>
        )}

        {signedIn && step.s === "confirm" && (
          <div>
            <div className="hud-label">{t.isThisYou}</div>
            <div className="mt-3 rounded-xl border border-pitch/25 bg-pitch/[0.06] p-4">
              <div className="font-display text-2xl font-bold">{step.entry.teamName}</div>
              <div className="mt-1 text-sm text-mid">{t.manager}: <span className="text-hi">{step.entry.managerName}</span></div>
              <div className="mt-1 text-sm text-mid">{t.overallRank}: <span className="font-mono tabular text-cyan">{step.entry.overallRank ? n(step.entry.overallRank.toLocaleString("en-IN")) : "–"}</span></div>
              <div className="mt-2 font-mono text-[11px] text-low">ID {n(step.entry.id)}{step.entry.source === "sample" ? " · sample data" : ""}</div>
            </div>
            <div className="mt-5 grid gap-2">
              <Button size="lg" onClick={() => setStep({ s: "pay", entry: step.entry })}>{t.confirm}</Button>
              <Button variant="ghost" onClick={() => setStep({ s: "id" })}>{t.notMe}</Button>
            </div>
          </div>
        )}

        {signedIn && step.s === "pay" && (
          <div>
            <div className="hud-label">{t.payWith}</div>
            <div className="mt-3 grid gap-3">
              {/* [A] Replace with Khalti and eSewa official brand marks per their guidelines. */}
              <button disabled={paying} onClick={() => pay(step.entry, "khalti")} className="flex h-14 items-center justify-between rounded-xl border border-[#5c2d91]/60 bg-[#5c2d91]/20 px-4 font-semibold transition-colors hover:bg-[#5c2d91]/35 disabled:opacity-50">
                <span>Khalti</span><span className="font-mono text-sm">{league.feeLabel}</span>
              </button>
              <button disabled={paying} onClick={() => pay(step.entry, "esewa")} className="flex h-14 items-center justify-between rounded-xl border border-[#60bb46]/60 bg-[#60bb46]/15 px-4 font-semibold transition-colors hover:bg-[#60bb46]/30 disabled:opacity-50">
                <span>eSewa</span><span className="font-mono text-sm">{league.feeLabel}</span>
              </button>
            </div>
            {paying && <p className="mt-3 text-sm text-mid">{t.processing}</p>}
            {error && <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
            <p className="mt-4 text-xs text-mid">{league.type === "survival" ? t.survivalNote : t.classicNote}</p>
            <p className="mt-1 text-xs text-low">{t.terms}</p>
            <Button variant="ghost" className="mt-2" onClick={() => setStep({ s: "confirm", entry: step.entry })}>← {t.notMe}</Button>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
