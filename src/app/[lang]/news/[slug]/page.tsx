import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { articles, getArticle } from "@/lib/data/news";
import { Badge } from "@/components/hud/primitives";

export function generateStaticParams() {
  return locales.flatMap((lang) => articles.map((a) => ({ lang, slug: a.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/news/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!a || !hasLocale(lang)) return {};
  return {
    title: a.title[lang],
    description: a.excerpt[lang],
    alternates: { languages: { en: `/en/news/${slug}`, ne: `/ne/news/${slug}` } },
    openGraph: { type: "article", publishedTime: a.publishedAt },
  };
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/news/[slug]">) {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!hasLocale(lang) || !a) notFound();
  const t = getDictionary(lang);
  const other = lang === "en" ? "ne" : "en";
  const jsonLd = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title[lang], datePublished: a.publishedAt, inLanguage: lang };
  return (
    <article className="mx-auto max-w-2xl py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href={`/${lang}/news`} className="text-sm text-cyan hover:underline">← {t.news.title}</Link>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Badge tone="crimson">{t.news.categories[a.category]}</Badge>
        <span className="font-mono text-xs text-low">{formatDate(a.publishedAt, lang)} · {formatNumber(a.minutes, lang)} {t.news.minRead}</span>
        <Link href={`/${other}/news/${a.slug}`} hrefLang={other} className="ml-auto rounded-lg border border-cyan/30 px-3 py-1.5 text-sm text-cyan hover:bg-cyan/10">{t.news.translation}</Link>
      </div>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight text-balance">{a.title[lang]}</h1>
      <p className="mt-4 text-xl text-mid">{a.excerpt[lang]}</p>
      <div className="my-8 h-px bg-gradient-to-r from-crimson/60 via-stroke to-transparent" />
      <div className="space-y-5 text-lg leading-relaxed text-hi/90">
        {a.body.map((p, i) => <p key={i}>{p[lang]}</p>)}
      </div>
    </article>
  );
}
