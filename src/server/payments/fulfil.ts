import "server-only";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import { nextReceiptNo } from "./receipt";
import { verifyPayment } from "./gateways";

/**
 * Verify a payment with its gateway on the server, then fulfil the order.
 * Idempotent: safe to call from the browser return, a webhook and the
 * reconciliation job for the same payment (PLT-03). Nothing is released
 * unless the gateway itself says the payment completed for the right amount.
 */
export async function verifyAndFulfil(paymentId: string) {
  const v = await verifyPayment(paymentId);
  return db.$transaction(async (tx) => {
    const pay = await tx.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { order: true } });
    if (pay.status === "COMPLETED") return { status: "completed" as const, orderId: pay.orderId };

    if (v.status !== "completed" || v.amountPaisa !== pay.amountPaisa) {
      const status = v.status === "pending" ? "PENDING" : v.status === "refunded" ? "REFUNDED" : "FAILED";
      await tx.payment.update({ where: { id: pay.id }, data: { status, raw: v.raw as Prisma.InputJsonValue } });
      if (status === "FAILED" && pay.order.status === "PENDING") await tx.order.update({ where: { id: pay.orderId }, data: { status: "FAILED" } });
      return { status: v.status === "pending" ? ("pending" as const) : ("failed" as const), orderId: pay.orderId };
    }

    const now = new Date();
    await tx.payment.update({ where: { id: pay.id }, data: { status: "COMPLETED", verifiedAt: now, raw: v.raw as Prisma.InputJsonValue } });
    const receiptNo = pay.order.receiptNo ?? (await nextReceiptNo(tx, now));
    await tx.order.update({ where: { id: pay.orderId }, data: { status: "PAID", paidAt: now, receiptNo } });

    if (pay.order.type === "FPL_ENTRY") {
      const entry = await tx.leagueEntry.findUniqueOrThrow({ where: { orderId: pay.orderId }, include: { league: true } });
      // Survival is scored by ERN, so the entry is live at once. Classic still needs the
      // one-tap join inside FPL; the join-check job moves it to JOINED.
      await tx.leagueEntry.update({
        where: { id: entry.id },
        data: entry.league.type === "SURVIVAL" ? { status: "JOINED", joinedAt: now } : { status: "PAID" },
      });
    } else if (pay.order.type === "CLUB_ENTRY") {
      await tx.tournamentTeam.update({ where: { orderId: pay.orderId }, data: { status: "PENDING_VERIFICATION" } });
    }
    await tx.auditLog.create({ data: { action: "payment.verified", entity: "Order", entityId: pay.orderId, after: { paymentId: pay.id, receiptNo, gateway: pay.gateway } } });
    return { status: "completed" as const, orderId: pay.orderId };
  });
}
