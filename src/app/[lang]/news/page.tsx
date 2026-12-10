import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatDate, formatNumber } from "@/lib/i18n/format";
import { articles } from "@/lib/data/news";
import { Badge } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/news">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).news.title } : {};
}

export default async function News({ params }: PageProps<"/[lang]/news">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [lead, ...rest] = articles;
  return (
    <div className="py-10">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{t.news.title}</h1>
      <p className="mt-3 text-lg text-mid">{t.news.body}</p>
      <Link href={`/${lang}/news/${lead.slug}`} className="glass glass-hover group mt-8 grid overflow-hidden md:grid-cols-[1.2fr_1fr]">
        <div className="relative min-h-52" style={{ background: `radial-gradient(circle at 30% 40%, ${lead.hue}55, transparent 60%), linear-gradient(135deg, #0e131b, #07090d)` }}>
          <span className="absolute bottom-4 left-4 font-display text-7xl font-bold text-white/10">{t.ticker.gw}{formatNumber(16, lang)}</span>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2"><Badge tone="crimson">{t.news.categories[lead.category]}</Badge><span className="font-mono text-xs text-low">{formatDate(lead.publishedAt, lang)}</span></div>
          <h2 className="mt-3 font-display text-2xl font-semibold leading-snug text-balance">{lead.title[lang]}</h2>
          <p className="mt-2 text-mid">{lead.excerpt[lang]}</p>
          <div className="mt-4 text-sm text-cyan">{t.news.readMore} · {formatNumber(lead.minutes, lang)} {t.news.minRead}</div>
        </div>
      </Link>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {rest.map((a) => (
          <Link key={a.slug} href={`/${lang}/news/${a.slug}`} className="glass glass-hover block overflow-hidden">
            <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${a.hue}, transparent)` }} />
            <div className="p-5">
              <div className="flex items-center gap-2"><Badge>{t.news.categories[a.category]}</Badge><span className="font-mono text-[11px] text-low">{formatDate(a.publishedAt, lang)}</span></div>
              <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{a.title[lang]}</h3>
              <p className="mt-1 text-sm text-mid">{a.excerpt[lang]}</p>
            </div>
          </Link>
        ))}
      </div>
      <p className="mt-4 font-mono text-xs text-low">Sample articles. Real content comes from the CMS.</p>
    </div>
  );
}
