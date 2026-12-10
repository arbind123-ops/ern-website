import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { ClubRegisterFlow } from "@/components/supporters/ClubRegisterFlow";
import { GlassCard } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/supporters/register">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).supporters.regCta } : {};
}

export default async function RegisterClub({ params }: PageProps<"/[lang]/supporters/register">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <div className="py-10">
      <Link href={`/${lang}/supporters`} className="text-sm text-cyan hover:underline">← {t.supporters.title}</Link>
      <Suspense fallback={<GlassCard className="mt-8 h-96 animate-pulse" />}>
        <RegisterBody lang={lang} />
      </Suspense>
    </div>
  );
}

async function RegisterBody({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const [user, tournament, clubs] = await Promise.all([
    getCurrentUser(),
    db.tournament.findFirst({ where: { status: "REGISTRATION" }, orderBy: { number: "desc" } }),
    db.club.findMany({ where: { verified: true }, orderBy: { name: "asc" } }),
  ]);
  if (!tournament) {
    return <GlassCard className="mt-8 p-6 text-mid">{t.supporters.errClosedReg}</GlassCard>;
  }
  const name = lang === "ne" ? tournament.nameNe : tournament.nameEn;
  return (
    <>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance">{t.supporters.regTitle} {name.split("·").pop()?.trim()}</h1>
      <p className="mt-2 max-w-2xl text-mid">{t.supporters.regBody}</p>
      <div className="mt-8">
        <ClubRegisterFlow
          lang={lang}
          user={user ? { name: user.name, phone: user.phone } : null}
          season={tournament.slug}
          seasonName={name}
          feePaisa={tournament.feePaisa}
          clubs={clubs.map((c) => ({ slug: c.slug, name: c.name, short: c.short, colors: [c.colorPrimary, c.colorSecondary] as [string, string] }))}
          t={{ s: t.supporters, a: t.account, fpl: t.fpl }}
        />
      </div>
    </>
  );
}
