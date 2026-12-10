import "server-only";
import { khalti } from "@/lib/payments/khalti";
import { esewa } from "@/lib/payments/esewa";
import type { CheckoutStart, VerifyResult } from "@/lib/payments/types";
import { db } from "@/server/db";

export type GatewayChoice = "khalti" | "esewa";
export const paymentsLive = () => process.env.PAYMENTS_MODE === "live";

/**
 * Start a payment with the chosen gateway. Outside live mode every payment goes
 * through the built-in mock gateway page, so the full redirect -> callback ->
 * server verification path still runs end to end.
 */
export async function startPayment(p: { paymentId: string; orderId: string; amountPaisa: number; description: string; choice: GatewayChoice; locale: string; baseUrl: string }): Promise<CheckoutStart> {
  const returnUrl = `${p.baseUrl}/api/payments/${paymentsLive() ? p.choice : "mock"}/callback`;
  if (!paymentsLive()) {
    return { kind: "redirect", url: `${p.baseUrl}/${p.locale}/checkout/mock?payment=${p.paymentId}`, gatewayRef: `MOCK-${p.paymentId}` };
  }
  const gw = p.choice === "khalti" ? khalti : esewa;
  // Our Payment.id is the purchase_order_id / transaction_uuid: unique per attempt.
  return gw.start({ orderId: p.paymentId, amountPaisa: p.amountPaisa, description: p.description, returnUrl, failureUrl: `${returnUrl}?failed=1&payment=${p.paymentId}` });
}

export async function verifyPayment(paymentId: string): Promise<VerifyResult> {
  const pay = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });
  if (pay.gateway === "MOCK") {
    if (paymentsLive()) return { status: "failed", amountPaisa: null, gatewayRef: pay.gatewayRef ?? "", raw: { error: "mock disabled" } };
    const outcome = (pay.raw as { mockOutcome?: string } | null)?.mockOutcome;
    const status = outcome === "completed" ? "completed" : outcome === "pending" ? "pending" : "failed";
    return { status, amountPaisa: status === "completed" ? pay.amountPaisa : null, gatewayRef: pay.gatewayRef ?? "", raw: pay.raw };
  }
  const gw = pay.gateway === "KHALTI" ? khalti : esewa;
  const ref = pay.gateway === "KHALTI" ? pay.gatewayRef! : pay.id;
  return gw.verify(ref, { orderId: pay.id, amountPaisa: pay.amountPaisa });
}
