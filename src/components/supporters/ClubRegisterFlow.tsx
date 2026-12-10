"use client";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/lib/i18n/config";
import { sessionActions, useSession, isNepaliMobile, type ClubPlayerRec } from "@/lib/account/session";
import { mockCheckout, mockReceiptNo, type MockOutcome } from "@/lib/payments/mock";
import type { Gateway } from "@/lib/payments/types";
import { Badge, Button, ButtonLink, GlassCard, cx } from "@/components/hud/primitives";
import { SignUpForm } from "@/components/account/SignUpForm";
import { formatNprClient } from "@/components/account/money";

type ClubOpt = { slug: string; name: string; short: string; colors: [string, string] };
type T = { s: Dictionary["supporters"]; a: Dictionary["account"]; fpl: Dictionary["fpl"]; mock: string };

const POS: ClubPlayerRec["pos"][] = ["GK", "DEF", "MID", "FWD"];
const blank = (): ClubPlayerRec => ({ name: "", pos: "MID", no: 0, dob: "", phone: "" });
const field = "h-11 w-full rounded-lg border border-stroke bg-black/40 px-3 text-base text-hi placeholder:text-low focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30";

/**
 * Supporters League squad registration by a club admin (SUP-03, SUP-04):
 * club -> players -> review & pay entry fee -> registered (pending moderator verification).
 * PREVIEW: payment is simulated and the registration is kept in this browser only.
 */
export function ClubRegisterFlow({ lang, season, seasonName, feePaisa, clubs, t }: { lang: Locale; season: string; seasonName: string; feePaisa: number; clubs: ClubOpt[]; t: T }) {
  const { user } = useSession();
  const [step, setStep] = useState(0);
  const [club, setClub] = useState("");
  const [newName, setNewName] = useState("");
  const [players, setPlayers] = useState<ClubPlayerRec[]>(() => Array.from({ length: 5 }, (_, i) => ({ ...blank(), pos: i === 0 ? "GK" : "MID" })));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<Gateway | null>(null);
  const [simulate, setSimulate] = useState<MockOutcome>("completed");
  const [done, setDone] = useState<{ receipt: string; ref: string } | null>(null);
  const s = t.s;
  const fee = formatNprClient(feePaisa, lang);
  const clubName = club === "__new" ? newName.trim() : clubs.find((c) => c.slug === club)?.name ?? "";

  if (!user) {
    return (
      <GlassCard className="corner-brackets mx-auto max-w-md p-6">
        <p className="mb-4 rounded-lg border border-cyan/25 bg-cyan/[0.06] px-3 py-2 text-sm text-cyan">{t.fpl.needAccount}</p>
        <SignUpForm t={t.a} compact />
      </GlassCard>
    );
  }

  const update = (i: number, patch: Partial<ClubPlayerRec>) => setPlayers((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  function checkClub() {
    if (!clubName) return setErr(s.errClub);
    setErr(null); setStep(1);
  }
  function checkPlayers() {
    if (players.length < 5 || players.length > 12) return setErr(s.errSquadSize);
    if (players.some((p) => !p.name.trim() || !p.dob)) return setErr(s.errPlayer);
    if (!players.some((p) => p.pos === "GK")) return setErr(s.errGk);
    const nos = players.map((p) => p.no);
    if (nos.some((n) => !Number.isInteger(n) || n < 1 || n > 99) || new Set(nos).size !== nos.length) return setErr(s.errJersey);
    if (players.some((p) => p.phone && !isNepaliMobile(p.phone))) return setErr(t.a.errPhone);
    setErr(null); setStep(2);
  }
  async function pay(g: Gateway) {
    setBusy(g); setErr(null);
    const r = await mockCheckout(g, feePaisa, simulate);
    setBusy(null);
    if (r.status !== "completed") {
      return setErr(r.status === "pending"
        ? (lang === "ne" ? "भुक्तानी अझै प्रक्रियामा छ। प्रमाणित भएपछि मात्र दर्ता पूरा हुन्छ।" : "Payment is still pending. Registration completes only once payment is verified.")
        : (lang === "ne" ? "भुक्तानी असफल भयो। तपाईंबाट पैसा काटिएको छैन।" : "Payment failed. You have not been charged."));
    }
    const receipt = mockReceiptNo();
    sessionActions.addClub({ season, club: club === "__new" ? `new:${clubName}` : club, clubName, players, status: "pending_verification", receipt, gatewayRef: r.gatewayRef, amountPaisa: feePaisa, at: new Date().toISOString() });
    setDone({ receipt, ref: r.gatewayRef }); setStep(3);
  }

  const steps = [s.stepClub, s.stepPlayers, s.stepPay, s.stepDone];

  return (
    <GlassCard className="corner-brackets p-5 sm:p-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Progress">
        {steps.map((label, i) => (
          <li key={label} className="min-w-0">
            <div className={cx("h-1 rounded-full", i <= step ? "bg-crimson shadow-[0_0_8px_#ff2d55]" : "bg-white/10")} />
            <div className={cx("mt-2 truncate font-mono text-[11px] uppercase tracking-wider", i === step ? "text-hi" : "text-low")}>{label}</div>
          </li>
        ))}
      </ol>

      <div className="mt-6" aria-live="polite">
        {step === 0 && (
          <div className="space-y-4">
            <fieldset>
              <legend className="text-sm font-medium">{s.chooseClub}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {[...clubs, { slug: "__new", name: s.newClub, short: "+", colors: ["#1a2230", "#0e131b"] as [string, string] }].map((c) => (
                  <label key={c.slug} className={cx("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors", club === c.slug ? "border-crimson/60 bg-crimson/10" : "border-stroke hover:border-white/20")}>
                    <input type="radio" name="club" value={c.slug} checked={club === c.slug} onChange={() => setClub(c.slug)} className="sr-only" />
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-semibold text-white" style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}>{c.short}</span>
                    <span className="min-w-0 leading-snug">{c.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {club === "__new" && (
              <label className="block text-sm font-medium">{s.newClubName}
                <input className={cx(field, "mt-1.5")} value={newName} onChange={(e) => setNewName(e.target.value)} />
              </label>
            )}
            <div className="grid gap-3 rounded-xl border border-stroke bg-black/20 p-4 text-sm sm:grid-cols-2">
              <div><div className="hud-label">{s.adminName}</div><div className="mt-1">{user.name}</div></div>
              <div><div className="hud-label">{s.adminPhone}</div><div className="mt-1 font-mono">{user.phone}</div></div>
            </div>
            {err && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
            <Button size="lg" className="w-full sm:w-auto" onClick={checkClub}>{s.next} →</Button>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="text-sm text-mid">{s.squadRule}</p>
            <div className="mt-4 space-y-3">
              {players.map((p, i) => (
                <div key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2 rounded-xl border border-stroke bg-black/20 p-3 md:grid-cols-[2.5rem_minmax(0,2fr)_6.5rem_4.5rem_9.5rem_minmax(0,1.3fr)_auto] md:items-center">
                  <span className="flex h-11 items-center justify-center font-mono text-xs text-low">{i + 1}</span>
                  <input aria-label={s.playerName} placeholder={s.playerName} className={field} value={p.name} onChange={(e) => update(i, { name: e.target.value })} />
                  <div className="col-start-2 grid grid-cols-3 gap-2 md:contents">
                    <select aria-label={s.position} className={field} value={p.pos} onChange={(e) => update(i, { pos: e.target.value as ClubPlayerRec["pos"] })}>
                      {POS.map((x) => <option key={x}>{x}</option>)}
                    </select>
                    <input aria-label={s.jersey} placeholder={s.jersey} inputMode="numeric" className={cx(field, "font-mono")} value={p.no || ""} onChange={(e) => update(i, { no: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
                    <input aria-label={s.dob} type="date" className={cx(field, "px-2 text-sm")} value={p.dob} onChange={(e) => update(i, { dob: e.target.value })} />
                  </div>
                  <input aria-label={s.playerPhone} placeholder={`${s.playerPhone} (98…)`} inputMode="tel" className={cx(field, "col-start-2 font-mono md:col-start-auto")} value={p.phone} onChange={(e) => update(i, { phone: e.target.value })} />
                  <button type="button" onClick={() => setPlayers((ps) => ps.filter((_, j) => j !== i))} disabled={players.length <= 5} className="col-start-2 h-11 justify-self-start rounded-lg px-3 text-sm text-mid hover:text-danger disabled:opacity-30 md:col-start-auto">{s.remove}</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setPlayers((ps) => [...ps, blank()])} disabled={players.length >= 12} className="mt-3 h-11 rounded-lg border border-dashed border-cyan/40 px-4 text-sm text-cyan hover:bg-cyan/5 disabled:opacity-40">+ {s.addPlayer} ({players.length}/12)</button>
            <p className="mt-3 text-xs text-low">{s.privacy}</p>
            {err && <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
            <div className="mt-5 flex gap-3">
              <Button variant="ghost" onClick={() => { setErr(null); setStep(0); }}>← {s.back}</Button>
              <Button size="lg" onClick={checkPlayers}>{s.next} →</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <div className="font-display text-xl font-semibold">{clubName}</div>
              <div className="text-sm text-mid">{seasonName}</div>
              <div className="mt-4 divide-y divide-white/5 rounded-xl border border-stroke">
                {players.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 text-sm">
                    <span className="w-6 font-mono text-mid">{p.no}</span>
                    <span className="flex-1 truncate">{p.name}</span>
                    <Badge tone={p.pos === "GK" ? "cyan" : "neutral"}>{p.pos}</Badge>
                  </div>
                ))}
              </div>
              <Button variant="ghost" className="mt-3" onClick={() => setStep(1)}>← {s.back}</Button>
            </div>
            <div>
              <div className="rounded-xl border border-stroke bg-black/30 p-4">
                <div className="hud-label">{s.entryFee}</div>
                <div className="mt-1 font-display text-3xl font-bold tabular text-crimson">{fee}</div>
              </div>
              <div className="mt-4 grid gap-3">
                <button disabled={!!busy} onClick={() => pay("khalti")} className="flex h-14 items-center justify-between rounded-xl border border-[#5c2d91]/60 bg-[#5c2d91]/20 px-4 font-semibold hover:bg-[#5c2d91]/35 disabled:opacity-50"><span>Khalti</span><span className="font-mono text-sm">{busy === "khalti" ? "…" : fee}</span></button>
                <button disabled={!!busy} onClick={() => pay("esewa")} className="flex h-14 items-center justify-between rounded-xl border border-[#60bb46]/60 bg-[#60bb46]/15 px-4 font-semibold hover:bg-[#60bb46]/30 disabled:opacity-50"><span>eSewa</span><span className="font-mono text-sm">{busy === "esewa" ? "…" : fee}</span></button>
              </div>
              {busy && <p className="mt-3 text-sm text-mid">{t.fpl.processing}</p>}
              {err && <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
              <fieldset className="mt-4 rounded-lg border border-dashed border-gold/30 p-3">
                <legend className="px-1 font-mono text-[10px] uppercase tracking-wider text-gold">Preview: simulate result</legend>
                <div className="flex flex-wrap gap-3 text-xs">
                  {(["completed", "pending", "failed"] as const).map((o) => (
                    <label key={o} className="flex items-center gap-1.5"><input type="radio" name="sim-club" checked={simulate === o} onChange={() => setSimulate(o)} className="accent-crimson" />{o}</label>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        )}

        {step === 3 && done && (
          <div className="text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-pitch/40 bg-pitch/15 text-2xl text-pitch shadow-[0_0_24px_-4px_#00e58f]">✓</div>
            <div className="mt-3 font-display text-2xl font-bold">{s.regDone}</div>
            <div className="mt-1 text-sm text-mid">{clubName} · {seasonName} · {players.length} {t.a.players}</div>
            <p className="mx-auto mt-4 max-w-md text-sm text-mid">{s.regDoneBody}</p>
            <dl className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-y-1 text-left font-mono text-xs">
              <dt className="text-low">{t.fpl.receipt}</dt><dd className="text-right">{done.receipt}</dd>
              <dt className="text-low">Ref</dt><dd className="truncate text-right">{done.ref}</dd>
            </dl>
            <p className="mt-2 font-mono text-[10px] text-gold">{t.mock}</p>
            <ButtonLink href={`/${lang}/account`} variant="outline" className="mt-5">{t.a.title} →</ButtonLink>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
