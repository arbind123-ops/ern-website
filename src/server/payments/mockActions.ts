"use server";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { paymentsLive } from "./gateways";
import { verifyAndFulfil } from "./fulfil";

/**
 * The built-in mock gateway (non-live only): records the tester's chosen outcome, then runs the
 * same server-side verify + fulfil step a real gateway callback runs, and lands on the result page.
 * (Redirecting a server action into an /api route doesn't complete a client navigation, so we
 * fulfil here directly; the /api/payments/mock/callback route stays for parity and manual tests.)
 */
export async function mockGatewayAction(paymentId: string, outcome: "completed" | "pending" | "failed") {
  if (paymentsLive()) throw new Error("mock gateway disabled");
  const pay = await db.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { order: true } });
  if (pay.gateway === "MOCK" && pay.status !== "COMPLETED") {
    const raw = (pay.raw ?? {}) as Record<string, unknown>;
    await db.payment.update({ where: { id: paymentId }, data: { raw: { ...raw, mockOutcome: outcome } } });
  }
  await verifyAndFulfil(pay.id).catch((e) => console.error("[payments] verify failed", pay.id, e));
  redirect(`/${pay.order.locale}/checkout/${pay.orderId}`);
}
