// SAMPLE DATA for the Command Center preview.
export const adminStats = { registrationsToday: 37, revenueTodayPaisa: 2450000, failedPayments: 2, syncMinutesAgo: 6 };

export const payments = [
  { ref: "KHL-pidx-8f2a", gateway: "Khalti", amountPaisa: 50000, status: "verified", at: "2026-12-10T13:31:00Z" },
  { ref: "ESW-0007X2Y", gateway: "eSewa", amountPaisa: 200000, status: "verified", at: "2026-12-10T13:22:00Z" },
  { ref: "KHL-pidx-77c1", gateway: "Khalti", amountPaisa: 50000, status: "pending", at: "2026-12-10T13:18:00Z" },
  { ref: "ESW-0007X1Q", gateway: "eSewa", amountPaisa: 30000, status: "mismatch", at: "2026-12-10T12:58:00Z" },
  { ref: "KHL-pidx-5b90", gateway: "Khalti", amountPaisa: 50000, status: "failed", at: "2026-12-10T12:40:00Z" },
] as const;

export const joinFlags = [
  { team: "Everest XI", league: "Ramailo 500", issue: "paid-not-joined", hours: 51 },
  { team: "Momo FC", league: "Elite 2000", issue: "joined-not-paid", hours: 3 },
] as const;

export const auditLog = [
  { who: "League Moderator", action: "Triggered FPL re-sync (Ramailo 500)", at: "2026-12-10T12:05:00Z" },
  { who: "Super Admin", action: "Approved manual registration, reason: gateway timeout", at: "2026-12-10T10:44:00Z" },
  { who: "Content Editor", action: "Scheduled article: GW16 captaincy", at: "2026-12-09T08:51:00Z" },
];
