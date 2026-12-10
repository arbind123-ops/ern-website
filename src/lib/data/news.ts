import type { Article } from "./types";

// SAMPLE CONTENT. In production articles come from the headless CMS (Sanity).
export const articles: Article[] = [
  {
    slug: "gw16-captaincy-shortlist",
    category: "FPL",
    publishedAt: "2026-12-09T09:00:00Z",
    minutes: 4,
    title: { en: "GW16 captaincy: how the ERN panel is thinking", ne: "GW16 क्याप्टेन्सी: ERN प्यानलको सोचाइ" },
    excerpt: {
      en: "Fixture difficulty, minutes risk and what top ERN managers are doing before Saturday's deadline.",
      ne: "शनिबारको डेडलाइनअघि फिक्स्चर कठिनाइ, खेल्ने समयको जोखिम र शीर्ष ERN म्यानेजरहरू के गर्दैछन्।",
    },
    body: [
      { en: "Sample article body. Editors will publish real tips from the CMS.", ne: "नमुना लेख। सम्पादकहरूले CMS बाट वास्तविक टिप्स प्रकाशित गर्नेछन्।" },
      { en: "Each article has linked English and Nepali versions, so readers switch language in one tap.", ne: "हरेक लेखका अंग्रेजी र नेपाली संस्करण जोडिएका हुन्छन्, त्यसैले एकै ट्यापमा भाषा बदल्न सकिन्छ।" },
    ],
    hue: "#ff2d55",
  },
  {
    slug: "watch-party-kathmandu",
    category: "Community",
    publishedAt: "2026-12-07T12:30:00Z",
    minutes: 2,
    title: { en: "ERN watch party: big-match night in Kathmandu", ne: "ERN वाच पार्टी: काठमाडौंमा ठूलो खेलको रात" },
    excerpt: {
      en: "Venue, kick-off in Nepal Time and how to reserve a seat with your ERN account.",
      ne: "स्थान, नेपाल समयमा किक-अफ र ERN खाताबाट सिट कसरी बुक गर्ने।",
    },
    body: [{ en: "Sample article body.", ne: "नमुना लेख।" }],
    hue: "#3ad4ff",
  },
  {
    slug: "grassroots-fund-update",
    category: "Honors",
    publishedAt: "2026-12-03T08:00:00Z",
    minutes: 3,
    title: { en: "Players Assistance Fund: December update", ne: "खेलाडी सहयोग कोष: डिसेम्बर अपडेट" },
    excerpt: {
      en: "Where this month's contributions went, with receipts in the public ledger.",
      ne: "यस महिनाको योगदान कहाँ गयो, सार्वजनिक खातामा रसिदसहित।",
    },
    body: [{ en: "Sample article body.", ne: "नमुना लेख।" }],
    hue: "#ffc83d",
  },
  {
    slug: "nepali-football-weekend",
    category: "Nepal",
    publishedAt: "2026-12-01T15:00:00Z",
    minutes: 5,
    title: { en: "Nepali football weekend round-up", ne: "नेपाली फुटबल सप्ताहान्त सारांश" },
    excerpt: {
      en: "Results and stories from Nepal's leagues and the national teams.",
      ne: "नेपाली लिग र राष्ट्रिय टोलीका नतिजा र कथा।",
    },
    body: [{ en: "Sample article body.", ne: "नमुना लेख।" }],
    hue: "#00e58f",
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
