import { notFound } from "next/navigation";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { Badge, ButtonLink, GlassCard } from "@/components/hud/primitives";

const modules = ["supporters", "show", "market", "more"] as const;

export function generateStaticParams() {
  return locales.flatMap((lang) => modules.map((module) => ({ lang, module })));
}

export default async function Soon({ params }: PageProps<"/[lang]/soon/[module]">) {
  const { lang, module } = await params;
  if (!hasLocale(lang) || !(modules as readonly string[]).includes(module)) notFound();
  const t = getDictionary(lang);
  if (module === "more") {
    const items = [
      { label: t.nav.supporters, href: `/${lang}/soon/supporters` },
      { label: t.nav.show, href: `/${lang}/soon/show` },
      { label: t.nav.market, href: `/${lang}/soon/market` },
      { label: t.nav.admin, href: `/${lang}/admin` },
      { label: t.nav.design, href: `/${lang}/design` },
    ];
    return (
      <div className="py-10">
        <h1 className="font-display text-3xl font-bold">{t.nav.more}</h1>
        <ul className="mt-6 grid gap-3">
          {items.map((i) => <li key={i.href}><Link href={i.href} className="glass glass-hover flex h-14 items-center justify-between px-5 font-medium">{i.label}<span className="text-mid">→</span></Link></li>)}
        </ul>
      </div>
    );
  }
  const name = { supporters: t.nav.supporters, show: t.nav.show, market: t.nav.market }[module as "supporters" | "show" | "market"];
  return (
    <div className="flex min-h-[50vh] items-center justify-center py-16">
      <GlassCard className="corner-brackets max-w-md p-8 text-center">
        <Badge tone="cyan">{t.home.comingPhase2}</Badge>
        <h1 className="mt-4 font-display text-3xl font-bold">{name}</h1>
        <p className="mt-2 text-mid">{t.common.soon}</p>
        <ButtonLink href={`/${lang}`} variant="outline" className="mt-6">{t.common.back}</ButtonLink>
      </GlassCard>
    </div>
  );
}
