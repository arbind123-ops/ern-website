import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { Logo } from "@/components/hud/Logo";
import { DataSaverToggle } from "./DataSaverToggle";

export function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const links = [t.common.board, t.common.contact, t.common.sponsors, t.common.privacy, t.common.terms, t.common.refunds];
  return (
    <footer className="mt-20 border-t border-stroke bg-surface/50 pb-28 lg:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm text-mid">{t.common.footerAbout}</p>
          <p className="mt-2 font-display text-sm font-semibold text-crimson">{t.meta.tagline}</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-mid">
            {links.map((l) => (
              <li key={l}><span className="cursor-not-allowed" title={t.common.soon}>{l}</span></li>
            ))}
            <li><Link href={`/${lang}/admin`} className="hover:text-hi">{t.nav.admin}</Link></li>
            <li><Link href={`/${lang}/design`} className="hover:text-hi">{t.nav.design}</Link></li>
          </ul>
          <DataSaverToggle label={t.common.dataSaver} />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 text-xs text-low sm:px-6">© 2017–2027 {t.common.rights}</div>
    </footer>
  );
}
