import "server-only";
import type { PaymentGateway } from "./types";

/**
 * Khalti KPG-2 ePayment adapter.
 * Docs: https://docs.khalti.com/khalti-epayment/
 * Needs KHALTI_SECRET_KEY and KHALTI_BASE_URL (sandbox: https://dev.khalti.com/api/v2).
 * NOT YET ACTIVE: needs ERN's merchant account (PRD A3). The preview uses ./mock.ts.
 */
const base = () => process.env.KHALTI_BASE_URL ?? "https://dev.khalti.com/api/v2";
const headers = () => ({
  Authorization: `Key ${process.env.KHALTI_SECRET_KEY ?? ""}`,
  "Content-Type": "application/json",
});

export const khalti: PaymentGateway = {
  id: "khalti",
  async start(req) {
    const res = await fetch(`${base()}/epayment/initiate/`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        return_url: req.returnUrl,
        website_url: new URL(req.returnUrl).origin,
        amount: req.amountPaisa, // Khalti takes paisa
        purchase_order_id: req.orderId,
        purchase_order_name: req.description,
      }),
    });
    if (!res.ok) throw new Error(`Khalti initiate failed: ${res.status}`);
    const d = await res.json();
    return { kind: "redirect", url: d.payment_url, gatewayRef: d.pidx };
  },
  async verify(pidx, expected) {
    const res = await fetch(`${base()}/epayment/lookup/`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ pidx }),
    });
    const d = await res.json();
    const ok = d.status === "Completed" && d.total_amount === expected.amountPaisa;
    return {
      status: ok ? "completed" : d.status === "Pending" || d.status === "Initiated" ? "pending" : d.status === "Refunded" ? "refunded" : "failed",
      amountPaisa: typeof d.total_amount === "number" ? d.total_amount : null,
      gatewayRef: pidx,
      raw: d,
    };
  },
};
