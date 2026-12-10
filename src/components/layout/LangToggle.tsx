"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { switchLocalePath, type Locale } from "@/lib/i18n/config";

export function LangToggle({ lang }: { lang: Locale }) {
  const pathname = usePathname() ?? `/${lang}`;
  return (
    <div className="flex h-9 items-center rounded-lg border border-stroke bg-black/30 p-0.5 font-mono text-xs" role="group" aria-label="Language">
      {(["en", "ne"] as const).map((l) => (
        <Link
          key={l}
          href={switchLocalePath(pathname, l)}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          className={`flex h-8 min-w-9 items-center justify-center rounded-md px-2 transition-colors ${l === lang ? "bg-crimson text-white" : "text-mid hover:text-hi"}`}
        >
          {l === "en" ? "EN" : "ने"}
        </Link>
      ))}
    </div>
  );
}
