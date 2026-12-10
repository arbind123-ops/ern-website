"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/en";
import { requestOtpAction, verifyOtpAction } from "@/server/auth/actions";
import { Button } from "@/components/hud/primitives";

const input =
  "mt-1.5 h-12 w-full rounded-xl border border-stroke bg-black/40 px-4 text-base text-hi placeholder:text-low focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/30";
const isNepaliMobile = (v: string) => /^9[78]\d{8}$/.test(v.replace(/[\s-]/g, "").replace(/^\+?977/, ""));

/** Phone-OTP sign-up / sign-in (PLT-01). The code is checked on the server; a session cookie is set. */
export function SignUpForm({ t, compact, lang }: { t: Dictionary["account"]; compact?: boolean; lang: "en" | "ne" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const errText = (e: string) =>
    ({ invalid_phone: t.errPhone, rate_limited: t.errRate, invalid_code: t.errOtp, expired: t.errExpired, too_many_attempts: t.errRate, name_required: t.errName } as Record<string, string>)[e] ?? t.errOtp;

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setErr(t.errName);
    if (!isNepaliMobile(phone)) return setErr(t.errPhone);
    setErr(null);
    start(async () => {
      const r = await requestOtpAction(phone);
      if (!r.ok) return setErr(errText(r.error));
      setStep("otp");
    });
  }
  function verify(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    start(async () => {
      const r = await verifyOtpAction({ phone, code: otp, name, email, locale: lang });
      if (!r.ok) return setErr(errText(r.error));
      router.refresh();
    });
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
          <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "…" : t.sendCode}</Button>
        </form>
      ) : (
        <form onSubmit={verify} noValidate className="mt-4 space-y-3">
          <label className="block text-sm font-medium">{t.otpLabel}
            <input className={`${input} text-center font-mono text-2xl tracking-[0.5em]`} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
          </label>
          <p className="text-xs text-mid">{t.otpSent} {phone}</p>
          {err && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={pending || otp.length !== 6}>{pending ? "…" : t.verify}</Button>
          <button type="button" onClick={() => { setStep("details"); setErr(null); }} className="w-full text-sm text-mid hover:text-hi">← {t.changeNumber}</button>
        </form>
      )}
    </div>
  );
}
