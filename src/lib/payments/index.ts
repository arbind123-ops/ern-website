import "server-only";
import { khalti } from "./khalti";
import { esewa } from "./esewa";
import type { Gateway, PaymentGateway } from "./types";

export const gateways: Record<Gateway, PaymentGateway> = { khalti, esewa };
export const paymentsMode = () => (process.env.PAYMENTS_MODE === "live" ? "live" : "mock");
