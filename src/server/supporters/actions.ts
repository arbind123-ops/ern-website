"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { getCurrentUser, hasRole } from "@/server/auth/session";
import { createOrderAndStart } from "@/server/payments/createOrder";
import type { CheckoutStart } from "@/lib/payments/types";
import { shortCode, slugify, squadSchema } from "./validation";

export type SquadResult =
  | { ok: true; start: CheckoutStart; orderId: string }
  | { ok: false; error: "signin" | "invalid" | "gk" | "jersey" | "closed" | "club_taken" | "already_registered" };

/** SUP-03/04: club admin registers the squad and pays the team entry fee. */
export async function registerSquadAction(input: z.input<typeof squadSchema>): Promise<SquadResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "signin" };
  const v = squadSchema.safeParse(input);
  if (!v.success) {
    const msg = v.error.issues[0]?.message;
    return { ok: false, error: msg === "gk" || msg === "jersey" ? msg : "invalid" };
  }
  const d = v.data;
  const t = await db.tournament.findUnique({ where: { slug: d.tournamentSlug } });
  if (!t || t.status !== "REGISTRATION") return { ok: false, error: "closed" };

  const club =
    "slug" in d.club
      ? await db.club.findUnique({ where: { slug: d.club.slug } })
      : await db.club.upsert({
          where: { slug: slugify(d.club.newName) },
          create: { slug: slugify(d.club.newName), name: d.club.newName, short: shortCode(d.club.newName), verified: false },
          update: {},
        });
  if (!club) return { ok: false, error: "invalid" };

  const existing = await db.tournamentTeam.findUnique({ where: { tournamentId_clubId: { tournamentId: t.id, clubId: club.id } } });
  if (existing && existing.adminUserId !== user.id) return { ok: false, error: "club_taken" };
  if (existing && existing.status !== "PENDING_PAYMENT" && existing.status !== "REJECTED") return { ok: false, error: "already_registered" };

  const r = await createOrderAndStart({
    userId: user.id,
    type: "CLUB_ENTRY",
    description: `${t.nameEn}: ${club.name} squad (${d.players.length} players)`,
    amountPaisa: t.feePaisa,
    choice: d.gateway,
    locale: d.locale,
    link: async (tx, orderId) => {
      const team = await tx.tournamentTeam.upsert({
        where: { tournamentId_clubId: { tournamentId: t.id, clubId: club.id } },
        create: { tournamentId: t.id, clubId: club.id, adminUserId: user.id, orderId, status: "PENDING_PAYMENT" },
        update: { orderId, status: "PENDING_PAYMENT", reviewedAt: null },
      });
      await tx.rosterSlot.deleteMany({ where: { tournamentTeamId: team.id } });
      for (const p of d.players) {
        const player = await tx.player.create({ data: { clubId: club.id, name: p.name, pos: p.pos, dob: new Date(`${p.dob}T00:00:00Z`), phone: p.phone } });
        await tx.rosterSlot.create({ data: { tournamentTeamId: team.id, playerId: player.id, jerseyNo: p.no } });
      }
      await tx.roleAssignment.upsert({
        where: { userId_role_scopeType_scopeId: { userId: user.id, role: "CLUB_ADMIN", scopeType: "club", scopeId: club.id } },
        update: {},
        create: { userId: user.id, role: "CLUB_ADMIN", scopeType: "club", scopeId: club.id },
      });
    },
  });
  return { ok: true, ...r };
}

/** League Moderator approves or rejects a paid squad (admin). */
export async function reviewSquadAction(teamId: string, approve: boolean) {
  const user = await getCurrentUser();
  if (!hasRole(user, "LEAGUE_MODERATOR")) throw new Error("forbidden");
  const before = await db.tournamentTeam.findUniqueOrThrow({ where: { id: teamId } });
  if (before.status !== "PENDING_VERIFICATION") return;
  const after = await db.tournamentTeam.update({
    where: { id: teamId },
    data: { status: approve ? "APPROVED" : "REJECTED", reviewedAt: new Date(), rosterLockedAt: approve ? new Date() : null },
  });
  await db.auditLog.create({ data: { actorId: user!.id, action: approve ? "squad.approved" : "squad.rejected", entity: "TournamentTeam", entityId: teamId, before: { status: before.status }, after: { status: after.status } } });
  revalidatePath("/[lang]/admin", "page");
}
