"use client";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import { isNepaliMobile, normalizePhone, sessionActions } from "@/lib/account/session";
import { Button } from "@/components/hud/primitives";

const input =
  "mt-1.5 h-12 w-full rounded-xl border border-stroke bg-black/40 px-4 text-base text-hi placeholder:text-low focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30";

/**
 * Phone-OTP sign-up (PLT-01). PREVIEW: no SMS is sent and the code is 123456.
 * Production: Auth.js + a Nepali SMS provider (e.g. Sparrow SMS / Aakash SMS).
 */
export function SignUpForm({ t, compact }: { t: Dictionary["account"]; compact?: boolean }) {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errName);
    if (!isNepaliMobile(phone)) return setErr(t.errPhone);
    setErr(null);
    setStep("otp");
  }
  function verify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.trim() !== "123456") return setErr(t.errOtp);
    sessionActions.signIn({ name: name.trim(), phone: normalizePhone(phone), email: email.trim() || undefined });
  }

  return (
    <div>
      {!compact && <h2 className="font-display text-xl font-semibold">{t.signUpTitle}</h2>}
      <p className="mt-1 text-sm text-mid">{t.signUpBody}</p>
      {step === "details" ? (
        <form onSubmit={send} noValidate className="mt-4 space-y-3">
          <label className="block text-sm font-medium">{t.name}
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
          <label className="block text-sm font-medium">{t.phone}
            <input className={`${input} font-mono tracking-wider`} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" />
            <span className="mt-1 block text-xs font-normal text-mid">{t.phoneHelp}</span>
          </label>
          <label className="block text-sm font-medium">{t.email}
            <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          {err && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button type="submit" size="lg" className="w-full">{t.sendCode}</Button>
        </form>
      ) : (
        <form onSubmit={verify} noValidate className="mt-4 space-y-3">
          <label className="block text-sm font-medium">{t.otpLabel}
            <input className={`${input} text-center font-mono text-2xl tracking-[0.5em]`} value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
          </label>
          <p className="font-mono text-xs text-gold">{t.otpHelp}</p>
          {err && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button type="submit" size="lg" className="w-full">{t.verify}</Button>
          <button type="button" onClick={() => { setStep("details"); setErr(null); }} className="w-full text-sm text-mid hover:text-hi">← {phone}</button>
        </form>
      )}
    </div>
  );
}
