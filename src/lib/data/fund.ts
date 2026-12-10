import type { Beneficiary, FundTx } from "./types";

// SAMPLE DATA. Real figures come from the append-only FundTransaction ledger.
export const fundTotals = {
  raisedPaisa: 38500000,
  disbursedPaisa: 26000000,
  milestonePaisa: 50000000,
};

export const beneficiaries: Beneficiary[] = [
  {
    id: "b1",
    name: { en: "Youth club, Kathmandu Valley (sample)", ne: "युवा क्लब, काठमाडौं उपत्यका (नमुना)" },
    kind: { en: "Grassroots club", ne: "तल्लो तहको क्लब" },
    amountPaisa: 12000000,
    date: "2026-10-14T00:00:00Z",
    purpose: { en: "Boots, balls and training bibs for the U-15 squad", ne: "U-15 टोलीका लागि बुट, बल र तालिम बिब" },
  },
  {
    id: "b2",
    name: { en: "National women's player (sample)", ne: "राष्ट्रिय महिला खेलाडी (नमुना)" },
    kind: { en: "Athlete", ne: "खेलाडी" },
    amountPaisa: 9000000,
    date: "2026-08-02T00:00:00Z",
    purpose: { en: "Injury rehabilitation and physiotherapy", ne: "चोट उपचार र फिजियोथेरापी" },
  },
  {
    id: "b3",
    name: { en: "Community school team (sample)", ne: "सामुदायिक विद्यालय टोली (नमुना)" },
    kind: { en: "School", ne: "विद्यालय" },
    amountPaisa: 5000000,
    date: "2026-05-20T00:00:00Z",
    purpose: { en: "Travel to a district tournament", ne: "जिल्ला प्रतियोगितामा यात्रा" },
  },
];

export const ledger: FundTx[] = [
  { id: "t6", date: "2026-12-08T00:00:00Z", direction: "in", source: { en: "League fees (10%)", ne: "लिग शुल्क (१०%)" }, amountPaisa: 4060000, note: { en: "Ramailo 500, GW15 batch", ne: "रमाइलो ५००, GW15 ब्याच" } },
  { id: "t5", date: "2026-11-30T00:00:00Z", direction: "in", source: { en: "Donations", ne: "दान" }, amountPaisa: 1250000, note: { en: "Watch party collection", ne: "वाच पार्टी संकलन" } },
  { id: "t4", date: "2026-10-14T00:00:00Z", direction: "out", source: { en: "Grant", ne: "अनुदान" }, amountPaisa: 12000000, note: { en: "Youth club kit (approved by 3 of 5)", ne: "युवा क्लब किट (५ मध्ये ३ द्वारा स्वीकृत)" } },
  { id: "t3", date: "2026-09-01T00:00:00Z", direction: "in", source: { en: "Sponsor", ne: "प्रायोजक" }, amountPaisa: 10000000, note: { en: "Season sponsor contribution", ne: "सिजन प्रायोजक योगदान" } },
  { id: "t2", date: "2026-08-02T00:00:00Z", direction: "out", source: { en: "Grant", ne: "अनुदान" }, amountPaisa: 9000000, note: { en: "Player rehabilitation", ne: "खेलाडी उपचार" } },
];
