import "server-only";
import en from "./en";
import ne from "./ne";
import type { Locale } from "./config";

const dictionaries = { en, ne };
export const getDictionary = (locale: Locale) => dictionaries[locale];
export type { Dictionary } from "./en";
