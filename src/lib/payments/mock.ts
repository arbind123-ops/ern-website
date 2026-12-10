/**
 * MOCK PAYMENTS for the preview build. No money moves.
 * Simulates the gateway round trip (initiate -> user pays -> server verify)
 * so the UI states can be designed and tested before merchant accounts exist.
 */
import type { Gateway } from "./types";

export type MockOutcome = "completed" | "pending" | "failed";

export async function mockCheckout(gateway: Gateway, amountPaisa: number, outcome: MockOutcome = "completed") {
  await new Promise((r) => setTimeout(r, 1400));
  const ref = gateway === "khalti" ? `KHL-mock-${rand(6)}` : `ESW-mock-${rand(8).toUpperCase()}`;
  return { status: outcome, gatewayRef: ref, amountPaisa };
}

export const mockLeagueCode = () => `${rand(3)}-${rand(3)}`.toLowerCase();
export const mockReceiptNo = () => `ERN-2026/27-${String(Math.floor(Math.random() * 90000) + 10000)}`;

function rand(n: number) {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join("");
}
