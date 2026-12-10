import "server-only";
import { db } from "@/server/db";
import { hmac, safeEqual, sixDigitCode } from "@/server/crypto";
import { sendSms } from "@/server/sms";
import { isNepaliMobile, normalizePhone } from "./phone";

const TTL_MS = 5 * 60_000;
const MAX_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

export type OtpRequestResult = { ok: true } | { ok: false; error: "invalid_phone" | "rate_limited" };

export async function requestOtp(rawPhone: string): Promise<OtpRequestResult> {
  if (!isNepaliMobile(rawPhone)) return { ok: false, error: "invalid_phone" };
  const phone = normalizePhone(rawPhone);
  const recent = await db.otpCode.count({ where: { phone, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  if (recent >= MAX_PER_HOUR) return { ok: false, error: "rate_limited" };
  // DEV_FIXED_OTP lets the preview/demo work without SMS. Never set it in production.
  const fixed = process.env.NODE_ENV !== "production" ? process.env.DEV_FIXED_OTP : undefined;
  const code = fixed && /^\d{6}$/.test(fixed) ? fixed : sixDigitCode();
  await db.otpCode.create({ data: { phone, codeHash: hmac(`${phone}:${code}`), expiresAt: new Date(Date.now() + TTL_MS) } });
  await sendSms(phone, `Your ERN code is ${code}. It expires in 5 minutes. / तपाईंको ERN कोड ${code} हो।`);
  return { ok: true };
}

export type OtpVerifyResult = { ok: true; phone: string } | { ok: false; error: "invalid_code" | "expired" | "too_many_attempts" };

export async function verifyOtp(rawPhone: string, code: string): Promise<OtpVerifyResult> {
  const phone = normalizePhone(rawPhone);
  const otp = await db.otpCode.findFirst({ where: { phone, consumedAt: null }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.expiresAt < new Date()) return { ok: false, error: "expired" };
  if (otp.attempts >= MAX_ATTEMPTS) return { ok: false, error: "too_many_attempts" };
  if (!safeEqual(otp.codeHash, hmac(`${phone}:${code.trim()}`))) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return { ok: false, error: "invalid_code" };
  }
  await db.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
  return { ok: true, phone };
}
