import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Inter, JetBrains_Mono, Mukta, Noto_Sans_Devanagari, Space_Grotesk } from "next/font/google";
import "../globals.css";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import { HudBar } from "@/components/layout/HudBar";
import { GwTicker } from "@/components/layout/GwTicker";
import { MobileDock } from "@/components/layout/MobileDock";
import { Footer } from "@/components/layout/Footer";
import { MockBanner } from "@/components/hud/primitives";

// Self-hosted by next/font, subset, font-display: swap (PRD 5.2).
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", weight: ["500", "600", "700"], display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["500", "600"], display: "swap" });
const mukta = Mukta({ subsets: ["devanagari"], variable: "--font-mukta", weight: ["600", "700"], display: "swap", preload: false });
const notoDeva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-noto-deva", weight: ["400", "500"], display: "swap", preload: false });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: { default: `${t.meta.title} · ${t.meta.tagline}`, template: `%s · ${t.meta.title}` },
    description: t.meta.description,
    alternates: { languages: { en: "/en", ne: "/ne" } },
    openGraph: { siteName: t.meta.title, locale: lang === "ne" ? "ne_NP" : "en_US" },
  };
}

export const viewport: Viewport = { themeColor: "#07090D", width: "device-width", initialScale: 1 };

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const fonts = [spaceGrotesk, inter, jetbrains, mukta, notoDeva].map((f) => f.variable).join(" ");
  return (
    <html lang={lang} className={`${fonts} antialiased`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-crimson focus:px-4 focus:py-2">
          Skip to content
        </a>
        <MockBanner text={t.common.mock} />
        <HudBar lang={lang} t={t} />
        <GwTicker lang={lang} t={t} />
        <main id="main" className="mx-auto max-w-7xl px-4 sm:px-6">{children}</main>
        <Footer lang={lang} t={t} />
        <Suspense fallback={null}>
        <MobileDock
          slots={[
            { key: "home", label: t.nav.home, href: `/${lang}`, icon: "home" },
            { key: "fpl", label: "FPL", href: `/${lang}/fpl`, icon: "fpl" },
            { key: "news", label: lang === "ne" ? "समाचार" : "News", href: `/${lang}/news`, icon: "news" },
            { key: "impact", label: t.nav.impact, href: `/${lang}/impact`, icon: "impact" },
            { key: "more", label: t.nav.more, href: `/${lang}/soon/more`, icon: "more" },
          ]}
        />
        </Suspense>
      </body>
    </html>
  );
}
