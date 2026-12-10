import { describe, expect, it } from "vitest";
import { esewaSignature } from "@/lib/payments/esewa";
import { fiscalYear } from "@/server/payments/receipt";

describe("eSewa signature", () => {
  // eSewa's docs show an example result that does not reproduce with standard HMAC-SHA256,
  // so this pins our output to an independently computed value for the documented input + UAT key.
  it("is base64 HMAC-SHA256 of the signed fields", () => {
    expect(esewaSignature("total_amount=100,transaction_uuid=11-201-13,product_code=EPAYTEST", "8gBm/:&EnhH.1/q(")).toBe("+jWFkfo8GeBSZ0iFw2O2QQ/hwHAjSPo7Tlbf/HWw50A=");
  });
});

describe("receipt fiscal year (starts mid-July, Nepal time)", () => {
  it("labels by the July start year", () => {
    expect(fiscalYear(new Date("2026-12-10T10:00:00Z"))).toBe("2026/27");
    expect(fiscalYear(new Date("2027-07-10T10:00:00Z"))).toBe("2026/27");
    expect(fiscalYear(new Date("2027-07-16T00:00:00Z"))).toBe("2027/28");
  });
  it("uses Kathmandu time at the boundary", () => {
    expect(fiscalYear(new Date("2027-07-15T19:00:00Z"))).toBe("2027/28"); // 00:45 on 16 Jul NPT
  });
});
