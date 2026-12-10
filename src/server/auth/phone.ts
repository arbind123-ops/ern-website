/** Nepali mobile numbers: 10 digits starting 97 or 98, optional +977 prefix. */
export const normalizePhone = (v: string) => v.replace(/[\s-]/g, "").replace(/^\+?977/, "");
export const isNepaliMobile = (v: string) => /^9[78]\d{8}$/.test(normalizePhone(v));
