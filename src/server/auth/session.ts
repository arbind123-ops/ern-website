import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/server/db";
import { newToken, sha256 } from "@/server/crypto";
import type { Role } from "@/generated/prisma/client";

const COOKIE = "ern_session";
const TTL_DAYS = 30;

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + TTL_DAYS * 86400_000);
  await db.session.create({ data: { userId, tokenHash: sha256(token), expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(COOKIE);
}

/** The signed-in user (with roles), or null. Cached per request. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { include: { roles: true } } },
  });
  if (!s || s.expiresAt < new Date()) return null;
  return s.user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export function hasRole(user: CurrentUser | null, ...roles: Role[]) {
  return !!user?.roles.some((r) => r.role === "SUPER_ADMIN" || roles.includes(r.role));
}
