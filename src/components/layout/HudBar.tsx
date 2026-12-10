import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { Logo } from "@/components/hud/Logo";
import { LangToggle } from "./LangToggle";
import { NavLinks } from "./NavLinks";
import { navItems } from "./nav";

export function HudBar({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stroke bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href={`/${lang}`} aria-label={t.meta.title} className="shrink-0">
          <Logo />
        </Link>
        <NavLinks items={navItems(lang, t)} soonLabel={t.nav.soon} />
        <div className="ml-auto flex items-center gap-2">
          <LangToggle lang={lang} />
          <Link href={`/${lang}/admin`} className="hidden h-9 items-center rounded-lg border border-stroke px-3 text-sm text-mid hover:text-hi sm:flex">
            {t.nav.account}
          </Link>
        </div>
      </div>
    </header>
  );
}
