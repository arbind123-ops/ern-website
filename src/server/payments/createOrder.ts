import "server-only";
import { db } from "@/server/db";
import type { OrderType } from "@/generated/prisma/client";
import { paymentsLive, startPayment, type GatewayChoice } from "./gateways";
import { baseUrl } from "@/server/baseUrl";

/** Create Order + Payment, run `link` in the same transaction, then hand off to the gateway. */
export async function createOrderAndStart(p: {
  userId: string;
  type: OrderType;
  description: string;
  amountPaisa: number;
  choice: GatewayChoice;
  locale: string;
  link: (tx: Parameters<Parameters<typeof db.$transaction>[0]>[0], orderId: string) => Promise<void>;
}) {
  const { order, payment } = await db.$transaction(async (tx) => {
    const order = await tx.order.create({ data: { userId: p.userId, type: p.type, description: p.description, totalPaisa: p.amountPaisa, locale: p.locale } });
    const payment = await tx.payment.create({
      data: { orderId: order.id, gateway: paymentsLive() ? (p.choice === "khalti" ? "KHALTI" : "ESEWA") : "MOCK", amountPaisa: p.amountPaisa, raw: { requested: p.choice } },
    });
    await p.link(tx, order.id);
    return { order, payment };
  });
  const start = await startPayment({ paymentId: payment.id, orderId: order.id, amountPaisa: p.amountPaisa, description: p.description, choice: p.choice, locale: p.locale, baseUrl: await baseUrl() });
  await db.payment.update({ where: { id: payment.id }, data: { gatewayRef: start.gatewayRef } });
  return { orderId: order.id, start };
}
