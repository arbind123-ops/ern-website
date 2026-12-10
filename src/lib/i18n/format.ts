import type { Locale } from "./config";

const NE_DIGITS = "०१२३४५६७८९";
export const toNepaliDigits = (s: string) => s.replace(/\d/g, (d) => NE_DIGITS[Number(d)]);

/** Money is stored as integer paisa everywhere (PRD 7). */
export function formatNpr(paisa: number, locale: Locale) {
  const rupees = Math.round(paisa / 100);
  const n = new Intl.NumberFormat("en-IN").format(rupees);
  return locale === "ne" ? `रु. ${toNepaliDigits(n)}` : `NPR ${n}`;
}

export function formatNumber(n: number, locale: Locale) {
  const s = new Intl.NumberFormat("en-IN").format(n);
  return locale === "ne" ? toNepaliDigits(s) : s;
}

/** Dates shown in Nepal Time (UTC+5:45). */
export function formatDate(iso: string, locale: Locale, withTime = false) {
  const s = new Intl.DateTimeFormat(locale === "ne" ? "ne-NP" : "en-GB", {
    timeZone: "Asia/Kathmandu",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(iso));
  return s;
}
