import type { Prisma } from "@/generated/prisma/client";

/**
 * Receipts are numbered per fiscal year (PLT-04). Nepal's fiscal year starts on
 * Shrawan 1 (mid-July), so we label it by Gregorian years: 16 Jul 2026 - 15 Jul 2027 = "2026/27".
 */
export function fiscalYear(d: Date) {
  const kt = new Date(d.getTime() + (5 * 60 + 45) * 60_000); // Asia/Kathmandu
  const y = kt.getUTCFullYear();
  const startsThisYear = kt.getUTCMonth() > 6 || (kt.getUTCMonth() === 6 && kt.getUTCDate() >= 16);
  const start = startsThisYear ? y : y - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, "0")}`;
}

export async function nextReceiptNo(tx: Prisma.TransactionClient, at = new Date()) {
  const fy = fiscalYear(at);
  const row = await tx.receiptCounter.upsert({
    where: { fiscalYear: fy },
    create: { fiscalYear: fy, last: 1 },
    update: { last: { increment: 1 } },
  });
  return `ERN-${fy}-${String(row.last).padStart(6, "0")}`;
}
