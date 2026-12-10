"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { verifyAndFulfil } from "./fulfil";

/** "Check again" on a pending payment: re-asks the gateway (never trusts the browser). */
export async function recheckOrderAction(orderId: string) {
  const user = await getCurrentUser();
  const order = await db.order.findUnique({ where: { id: orderId }, include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } } });
  if (!user || !order || order.userId !== user.id || !order.payments[0]) return;
  await verifyAndFulfil(order.payments[0].id);
  revalidatePath(`/${order.locale}/checkout/${orderId}`);
}
