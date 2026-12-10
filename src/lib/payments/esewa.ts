import "server-only";
import { createHmac } from "node:crypto";
import type { PaymentGateway } from "./types";

/**
 * eSewa ePay v2 adapter.
 * Docs: https://developer.esewa.com.np/pages/Epay
 * Needs ESEWA_PRODUCT_CODE, ESEWA_SECRET_KEY, ESEWA_FORM_URL, ESEWA_STATUS_URL.
 * NOT YET ACTIVE: needs ERN's merchant account (PRD A3). The preview uses ./mock.ts.
 */
const cfg = () => ({
  productCode: process.env.ESEWA_PRODUCT_CODE ?? "EPAYTEST",
  secret: process.env.ESEWA_SECRET_KEY ?? "",
  formUrl: process.env.ESEWA_FORM_URL ?? "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  statusUrl: process.env.ESEWA_STATUS_URL ?? "https://uat.esewa.com.np/api/epay/transaction/status/",
});

const rupees = (paisa: number) => (paisa / 100).toFixed(2).replace(/\.00$/, "");

export function esewaSignature(message: string, secret: string) {
  return createHmac("sha256", secret).update(message).digest("base64");
}

export const esewa: PaymentGateway = {
  id: "esewa",
  async start(req) {
    const c = cfg();
    const total = rupees(req.amountPaisa); // eSewa takes rupees
    const signed = "total_amount,transaction_uuid,product_code";
    const fields = {
      amount: total,
      tax_amount: "0",
      total_amount: total,
      transaction_uuid: req.orderId,
      product_code: c.productCode,
      product_service_charge: "0",
      product_delivery_charge: "0",
      success_url: req.returnUrl,
      failure_url: req.failureUrl,
      signed_field_names: signed,
      signature: esewaSignature(
        `total_amount=${total},transaction_uuid=${req.orderId},product_code=${c.productCode}`,
        c.secret,
      ),
    };
    return { kind: "form-post", url: c.formUrl, fields, gatewayRef: req.orderId };
  },
  async verify(transactionUuid, expected) {
    const c = cfg();
    const q = new URLSearchParams({
      product_code: c.productCode,
      total_amount: rupees(expected.amountPaisa),
      transaction_uuid: transactionUuid,
    });
    const d = await (await fetch(`${c.statusUrl}?${q}`)).json();
    const map: Record<string, "completed" | "pending" | "failed" | "refunded"> = {
      COMPLETE: "completed", PENDING: "pending", AMBIGUOUS: "pending",
      FULL_REFUND: "refunded", PARTIAL_REFUND: "refunded", NOT_FOUND: "failed", CANCELED: "failed",
    };
    return { status: map[d.status] ?? "unknown", amountPaisa: d.total_amount ? Math.round(Number(d.total_amount) * 100) : null, gatewayRef: d.ref_id ?? transactionUuid, raw: d };
  },
};
