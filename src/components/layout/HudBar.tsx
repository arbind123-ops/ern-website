import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { Logo } from "@/components/hud/Logo";
import { LangToggle } from "./LangToggle";
import { NavLinks } from "./NavLinks";
import { navItems } from "./nav";
import { Suspense } from "react";
import { AccountChip, AccountChipFallback } from "@/components/account/AccountChip";

export function HudBar({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stroke bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href={`/${lang}`} aria-label={t.meta.title} className="shrink-0">
          <Logo />
        </Link>
        <Suspense fallback={<nav aria-label="Main" className="hidden flex-1 lg:flex" />}>
          <NavLinks items={navItems(lang, t)} soonLabel={t.nav.soon} />
        </Suspense>
        <div className="ml-auto flex items-center gap-2">
          <Suspense fallback={<div className="h-9 w-[76px] rounded-lg border border-stroke" />}>
            <LangToggle lang={lang} />
          </Suspense>
          <Suspense fallback={<AccountChipFallback href={`/${lang}/account`} signInLabel={t.nav.account} />}>
            <AccountChip href={`/${lang}/account`} signInLabel={t.nav.account} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
