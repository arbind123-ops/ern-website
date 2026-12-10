export type Gateway = "khalti" | "esewa";

export type CheckoutRequest = {
  orderId: string;        // our Order.id, also used as purchase_order_id / transaction_uuid
  amountPaisa: number;    // money is always integer paisa internally (PRD 7)
  description: string;
  returnUrl: string;      // where the gateway sends the user back
  failureUrl: string;
};

/** What the browser needs to hand the user to the gateway. */
export type CheckoutStart =
  | { kind: "redirect"; url: string; gatewayRef: string }
  | { kind: "form-post"; url: string; fields: Record<string, string>; gatewayRef: string };

export type VerifyResult = {
  status: "completed" | "pending" | "failed" | "refunded" | "unknown";
  amountPaisa: number | null;
  gatewayRef: string;
  raw: unknown;
};

export interface PaymentGateway {
  id: Gateway;
  start(req: CheckoutRequest): Promise<CheckoutStart>;
  /** Server-side verification. Fulfilment happens ONLY after this says completed (PLT-03). */
  verify(gatewayRef: string, expected: { orderId: string; amountPaisa: number }): Promise<VerifyResult>;
}
