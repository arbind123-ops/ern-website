"use server";
import { z } from "zod";
import { db } from "@/server/db";
import { requestOtp, verifyOtp } from "./otp";
import { createSession, destroySession } from "./session";
import { normalizePhone } from "./phone";

export type ActionResult = { ok: true } | { ok: false; error: string };

const phoneSchema = z.string().trim().min(10).max(16);

export async function requestOtpAction(phone: string): Promise<ActionResult> {
  const p = phoneSchema.safeParse(phone);
  if (!p.success) return { ok: false, error: "invalid_phone" };
  return requestOtp(p.data);
}

const verifySchema = z.object({
  phone: phoneSchema,
  code: z.string().trim().regex(/^\d{6}$/),
  name: z.string().trim().max(80).optional(),
  email: z.email().optional().or(z.literal("")),
  locale: z.enum(["en", "ne"]).default("en"),
});

/** Verifies the code, creates the user on first sign-in, and starts a session. */
export async function verifyOtpAction(input: z.input<typeof verifySchema>): Promise<ActionResult> {
  const v = verifySchema.safeParse(input);
  if (!v.success) return { ok: false, error: "invalid_code" };
  const r = await verifyOtp(v.data.phone, v.data.code);
  if (!r.ok) return r;
  const phone = normalizePhone(r.phone);
  const existing = await db.user.findUnique({ where: { phone } });
  if (!existing && !v.data.name) return { ok: false, error: "name_required" };
  const user = existing ?? (await db.user.create({ data: { phone, name: v.data.name!, email: v.data.email || null, locale: v.data.locale } }));
  // Bootstrap admins from env (comma-separated phones) so the Board can sign in to /admin.
  const admins = (process.env.ADMIN_PHONES ?? "").split(",").map((s) => normalizePhone(s.trim())).filter(Boolean);
  if (admins.includes(phone)) {
    await db.roleAssignment.upsert({
      where: { userId_role_scopeType_scopeId: { userId: user.id, role: "SUPER_ADMIN", scopeType: "", scopeId: "" } },
      update: {},
      create: { userId: user.id, role: "SUPER_ADMIN", scopeType: "", scopeId: "" },
    });
  }
  await createSession(user.id);
  return { ok: true };
}

export async function signOutAction(): Promise<void> {
  await destroySession();
}
