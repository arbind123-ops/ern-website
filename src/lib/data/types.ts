export type Localized = { en: string; ne: string };

export type League = {
  slug: string;
  fplLeagueId: number;
  name: Localized;
  type: "classic" | "survival";
  feePaisa: number;
  prizePoolPaisa: number;
  capacity: number;
  filled: number;
  closesAt: string;
  prizeSplit: Localized;
  rules: Localized[];
  accent: "crimson" | "gold" | "cyan" | "pitch";
};

export type Standing = {
  rank: number;
  lastRank: number;
  manager: string;
  team: string;
  gwPoints: number;
  total: number;
  fplEntryId: number;
};

export type Article = {
  slug: string;
  category: "EPL" | "FPL" | "Nepal" | "Community" | "Honors";
  publishedAt: string;
  minutes: number;
  title: Localized;
  excerpt: Localized;
  body: Localized[];
  hue: string;
};

export type FundTx = {
  id: string;
  date: string;
  direction: "in" | "out";
  source: Localized;
  amountPaisa: number;
  note: Localized;
};

export type Beneficiary = {
  id: string;
  name: Localized;
  kind: Localized;
  amountPaisa: number;
  date: string;
  purpose: Localized;
};
