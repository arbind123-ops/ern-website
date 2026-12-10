"use server";
import { z } from "zod";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { fetchEntry } from "@/lib/fpl/client";
import { createOrderAndStart } from "@/server/payments/createOrder";
import type { CheckoutStart } from "@/lib/payments/types";

const schema = z.object({
  leagueSlug: z.string().min(1),
  fplEntryId: z.coerce.number().int().positive().max(999_999_999),
  gateway: z.enum(["khalti", "esewa"]),
  locale: z.enum(["en", "ne"]),
});

export type StartEntryResult =
  | { ok: true; start: CheckoutStart; orderId: string }
  | { ok: false; error: "signin" | "invalid" | "closed" | "full" | "not_found" | "duplicate" | "team_claimed" };

/** FPL-02/03: validate the team, create the order and hand off to Khalti/eSewa. */
export async function startFplEntryAction(input: z.input<typeof schema>): Promise<StartEntryResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "signin" };
  const v = schema.safeParse(input);
  if (!v.success) return { ok: false, error: "invalid" };
  const { leagueSlug, fplEntryId, gateway, locale } = v.data;

  const league = await db.fplLeague.findUnique({ where: { slug: leagueSlug } });
  if (!league || !league.active || league.closesAt < new Date()) return { ok: false, error: "closed" };
  const taken = await db.leagueEntry.count({ where: { leagueId: league.id, status: { in: ["PAID", "JOINED", "ELIMINATED"] } } });
  if (taken >= league.capacity) return { ok: false, error: "full" };

  const fpl = await fetchEntry(fplEntryId);
  if (!fpl) return { ok: false, error: "not_found" };

  const existingTeam = await db.fplTeam.findUnique({ where: { fplEntryId } });
  if (existingTeam && existingTeam.userId !== user.id) return { ok: false, error: "team_claimed" };
  const team = await db.fplTeam.upsert({
    where: { fplEntryId },
    create: { fplEntryId, userId: user.id, teamName: fpl.teamName, managerName: fpl.managerName },
    update: { teamName: fpl.teamName, managerName: fpl.managerName, verifiedAt: new Date() },
  });

  const existing = await db.leagueEntry.findUnique({ where: { leagueId_fplTeamId: { leagueId: league.id, fplTeamId: team.id } } });
  if (existing && existing.status !== "PENDING_PAYMENT" && existing.status !== "REMOVED") return { ok: false, error: "duplicate" };

  const r = await createOrderAndStart({
    userId: user.id,
    type: "FPL_ENTRY",
    description: `${league.nameEn}: ${team.teamName} (${fplEntryId})`,
    amountPaisa: league.feePaisa,
    choice: gateway,
    locale,
    link: async (tx, orderId) => {
      await tx.leagueEntry.upsert({
        where: { leagueId_fplTeamId: { leagueId: league.id, fplTeamId: team.id } },
        create: { leagueId: league.id, fplTeamId: team.id, userId: user.id, orderId, status: "PENDING_PAYMENT" },
        update: { orderId, status: "PENDING_PAYMENT", userId: user.id },
      });
    },
  });
  return { ok: true, ...r };
}

/** Fan says "I've joined" in FPL: the join-check job confirms; this only records the claim time. */
export async function confirmJoinedClaimAction(entryId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await db.auditLog.create({ data: { actorId: user.id, action: "entry.join_claimed", entity: "LeagueEntry", entityId: entryId } });
}
