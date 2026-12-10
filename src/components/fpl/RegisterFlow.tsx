"use client";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/config";
import { mockCheckout, mockLeagueCode, mockReceiptNo, type MockOutcome } from "@/lib/payments/mock";
import type { Gateway } from "@/lib/payments/types";
import { Button, ButtonLink, GlassCard } from "@/components/hud/primitives";
import { sessionActions, useSession } from "@/lib/account/session";
import { SignUpForm } from "@/components/account/SignUpForm";

type Entry = { id: number; teamName: string; managerName: string; overallRank: number | null; source: "fpl" | "sample" };
type Step =
  | { s: "id" }
  | { s: "confirm"; entry: Entry }
  | { s: "pay"; entry: Entry }
  | { s: "processing"; entry: Entry; gateway: Gateway }
  | { s: "failed"; entry: Entry; outcome: MockOutcome }
  | { s: "done"; entry: Entry; code: string; receipt: string; ref: string };

const NE = "०१२३४५६७८९";

/**
 * FPL league registration: account -> Team ID -> confirm team -> pay -> joined (FPL-02, FPL-03).
 * PREVIEW: payments are simulated by lib/payments/mock.ts. In production the "pay" step
 * calls a server action that creates the Order and hands off to Khalti/eSewa, and the code
 * is released only after server-side verification.
 */
export function RegisterFlow({ lang, league, t, ta, mockNote }: { lang: Locale; league: { slug: string; name: string; type: "classic" | "survival"; feePaisa: number; feeLabel: string }; t: Dictionary["fpl"]; ta: Dictionary["account"]; mockNote: string }) {
  const { user } = useSession();
  const [step, setStep] = useState<Step>({ s: "id" });
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [simulate, setSimulate] = useState<MockOutcome>("completed");
  const n = (v: number | string) => (lang === "ne" ? String(v).replace(/\d/g, (d) => NE[+d]) : String(v));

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

  async function pay(entry: Entry, gateway: Gateway) {
    setStep({ s: "processing", entry, gateway });
    const r = await mockCheckout(gateway, league.feePaisa, simulate);
    if (r.status !== "completed") return setStep({ s: "failed", entry, outcome: r.status });
    // Classic: FPL has no API to add a team, so the fan joins with one tap via the auto-join link
    // and the join-check job confirms it. Survival: ERN scores it, so the entry is live immediately.
    const code = league.type === "classic" ? mockLeagueCode() : "";
    const receipt = mockReceiptNo();
    sessionActions.addEntry({
      league: league.slug, leagueName: league.name, type: league.type, teamId: entry.id, teamName: entry.teamName,
      status: league.type === "classic" ? "paid_pending_join" : "joined", code: code || undefined,
      receipt, gatewayRef: r.gatewayRef, amountPaisa: league.feePaisa, at: new Date().toISOString(),
    });
    setStep({ s: "done", entry, code, receipt, ref: r.gatewayRef });
  }

  const stepIndex = { id: user ? 0 : -1, confirm: 1, pay: 2, processing: 2, failed: 2, done: 3 }[step.s];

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
        {!user && step.s === "id" && (
          <div>
            <p className="mb-4 rounded-lg border border-cyan/25 bg-cyan/[0.06] px-3 py-2 text-sm text-cyan">{t.needAccount}</p>
            <SignUpForm t={ta} compact />
          </div>
        )}
        {user && step.s === "id" && (
          <form onSubmit={check} noValidate>
            <label htmlFor="team-id" className="text-sm font-medium">{t.teamIdLabel}</label>
            <input
              id="team-id"
              inputMode="numeric"
              autoComplete="off"
              placeholder="1234567"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              aria-invalid={!!error}
              aria-describedby="team-id-help team-id-err"
              className="mt-2 h-14 w-full rounded-xl border border-stroke bg-black/40 px-4 font-mono text-2xl tabular tracking-widest text-hi placeholder:text-low focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30"
            />
            <p id="team-id-help" className="mt-2 text-xs text-mid">{t.teamIdHelp}</p>
            {error && <p id="team-id-err" role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>{busy ? t.checking : t.check}</Button>
          </form>
        )}

        {step.s === "confirm" && (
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

        {step.s === "pay" && (
          <div>
            <div className="hud-label">{t.payWith}</div>
            <div className="mt-3 grid gap-3">
              {/* [A] Replace with Khalti and eSewa official brand marks per their guidelines. */}
              <button onClick={() => pay(step.entry, "khalti")} className="flex h-14 items-center justify-between rounded-xl border border-[#5c2d91]/60 bg-[#5c2d91]/20 px-4 font-semibold transition-colors hover:bg-[#5c2d91]/35">
                <span>Khalti</span><span className="font-mono text-sm">{league.feeLabel}</span>
              </button>
              <button onClick={() => pay(step.entry, "esewa")} className="flex h-14 items-center justify-between rounded-xl border border-[#60bb46]/60 bg-[#60bb46]/15 px-4 font-semibold transition-colors hover:bg-[#60bb46]/30">
                <span>eSewa</span><span className="font-mono text-sm">{league.feeLabel}</span>
              </button>
            </div>
            <p className="mt-4 text-xs text-mid">{t.youGet}</p>
            <p className="mt-1 text-xs text-low">{t.terms}</p>
            <fieldset className="mt-4 rounded-lg border border-dashed border-gold/30 p-3">
              <legend className="px-1 font-mono text-[10px] uppercase tracking-wider text-gold">Preview: simulate result</legend>
              <div className="flex flex-wrap gap-3 text-xs">
                {(["completed", "pending", "failed"] as const).map((o) => (
                  <label key={o} className="flex items-center gap-1.5">
                    <input type="radio" name="sim" checked={simulate === o} onChange={() => setSimulate(o)} className="accent-crimson" />
                    {o}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step.s === "processing" && (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="size-10 animate-spin rounded-full border-2 border-white/15 border-t-crimson" aria-hidden />
            <p className="mt-4 text-sm text-mid">{t.processing}</p>
            <p className="mt-1 font-mono text-xs text-low">{step.gateway === "khalti" ? "Khalti" : "eSewa"} · mock</p>
          </div>
        )}

        {step.s === "failed" && (
          <div>
            <p role="alert" className={`rounded-lg border px-3 py-3 text-sm ${step.outcome === "pending" ? "border-gold/30 bg-gold/10 text-gold" : "border-danger/30 bg-danger/10 text-danger"}`}>
              {step.outcome === "pending"
                ? lang === "ne" ? "भुक्तानी अझै प्रक्रियामा छ। प्रमाणित नभएसम्म लिग कोड दिइँदैन; हामी स्वतः पुनः जाँच गर्नेछौं।" : "Payment is still pending. The league code is only released once the payment is verified; we'll re-check automatically."
                : lang === "ne" ? "भुक्तानी असफल भयो। तपाईंबाट पैसा काटिएको छैन। फेरि प्रयास गर्नुहोस्।" : "Payment failed. You have not been charged. Please try again."}
            </p>
            <Button size="lg" className="mt-5 w-full" onClick={() => setStep({ s: "pay", entry: step.entry })}>{t.pay}</Button>
          </div>
        )}

        {step.s === "done" && (
          <div className="text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-pitch/40 bg-pitch/15 text-2xl text-pitch shadow-[0_0_24px_-4px_#00e58f]">✓</div>
            <div className="mt-3 font-display text-2xl font-bold">{t.success}</div>
            <div className="mt-1 text-sm text-mid">{step.entry.teamName} → {league.name}</div>
            {league.type === "classic" ? (
              <>
                <p className="mt-4 text-sm text-mid">{t.classicDone}</p>
                <a href={`https://fantasy.premierleague.com/leagues/auto-join/${step.code}`} target="_blank" rel="noreferrer" className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-crimson font-semibold text-white hover:bg-crimson-deep">{t.joinOneTap} ↗</a>
                <div className="mt-3 rounded-xl border border-stroke bg-black/40 p-3">
                  <div className="hud-label">{t.yourCode}</div>
                  <div className="mt-1 select-all font-mono text-2xl font-semibold tracking-[0.2em] text-gold">{step.code}</div>
                </div>
              </>
            ) : (
              <p className="mt-4 rounded-xl border border-pitch/25 bg-pitch/[0.06] p-4 text-sm text-pitch">{t.survivalDone}</p>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-y-1 text-left font-mono text-xs">
              <dt className="text-low">{t.receipt}</dt><dd className="text-right">{step.receipt}</dd>
              <dt className="text-low">Ref</dt><dd className="truncate text-right">{step.ref}</dd>
            </dl>
            <p className="mt-3 text-xs text-mid">{t.sentTo}</p>
            <p className="mt-1 font-mono text-[10px] text-gold">{mockNote}</p>
            <div className="mt-4 grid gap-2">
              <ButtonLink href={`/${lang}/account`} variant="outline">{t.myEntries}</ButtonLink>
              <Button variant="ghost" onClick={() => { setTeamId(""); setStep({ s: "id" }); }}>{t.startOver}</Button>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
