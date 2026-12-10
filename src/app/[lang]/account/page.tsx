import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { AccountView } from "@/components/account/AccountView";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).account.title, robots: { index: false } } : {};
}

export default async function Account({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <div className="py-10">
      <AccountView lang={lang} t={{ account: t.account, fpl: t.fpl, common: t.common }} />
    </div>
  );
}
