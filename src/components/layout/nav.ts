import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export type NavItem = { key: string; label: string; href: string; soon?: boolean };

export function navItems(lang: Locale, t: Dictionary): NavItem[] {
  return [
    { key: "fpl", label: t.nav.fpl, href: `/${lang}/fpl` },
    { key: "news", label: t.nav.news, href: `/${lang}/news` },
    { key: "impact", label: t.nav.impact, href: `/${lang}/impact` },
    { key: "supporters", label: t.nav.supporters, href: `/${lang}/soon/supporters`, soon: true },
    { key: "show", label: t.nav.show, href: `/${lang}/soon/show`, soon: true },
    { key: "market", label: t.nav.market, href: `/${lang}/soon/market`, soon: true },
  ];
}
