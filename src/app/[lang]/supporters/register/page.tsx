import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { clubs, seasons } from "@/lib/data/supporters";
import { ClubRegisterFlow } from "@/components/supporters/ClubRegisterFlow";

export async function generateMetadata({ params }: PageProps<"/[lang]/supporters/register">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).supporters.regCta } : {};
}

export default async function RegisterClub({ params }: PageProps<"/[lang]/supporters/register">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const season = seasons.find((s) => s.status === "registration");
  if (!season) notFound();
  return (
    <div className="py-10">
      <Link href={`/${lang}/supporters`} className="text-sm text-cyan hover:underline">← {t.supporters.title}</Link>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance">{t.supporters.regTitle} {season.name[lang].split("·").pop()?.trim()}</h1>
      <p className="mt-2 max-w-2xl text-mid">{t.supporters.regBody}</p>
      <div className="mt-8">
        <ClubRegisterFlow
          lang={lang}
          season={season.slug}
          seasonName={season.name[lang]}
          feePaisa={season.entryFeePaisa ?? 0}
          clubs={clubs.map((c) => ({ slug: c.slug, name: c.name, short: c.short, colors: c.colors }))}
          t={{ s: t.supporters, a: t.account, fpl: t.fpl, mock: t.common.mock }}
        />
      </div>
    </div>
  );
}
