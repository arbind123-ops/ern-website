"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Slot = { key: string; label: string; href: string; icon: string };

const icons: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  fpl: "M4 20V10m6 10V4m6 16v-8m4 8H2",
  news: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5",
  impact: "M12 21s-8-4.5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6.5-8 11-8 11z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

/** Mobile bottom dock: hides on scroll down, returns on scroll up (PRD 5.3). */
export function MobileDock({ slots }: { slots: Slot[] }) {
  const pathname = usePathname() ?? "";
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const activeKey =
    slots.slice(1).find((s) => pathname.startsWith(s.href))?.key ?? (slots[0] && pathname === slots[0].href ? slots[0].key : "");
  return (
    <nav
      aria-label="Dock"
      className={`fixed inset-x-3 bottom-3 z-40 transition-transform duration-200 ease-[var(--ease-hud)] lg:hidden ${hidden ? "translate-y-[140%]" : ""}`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="glass mx-auto flex max-w-md justify-between px-2 py-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)]">
        {slots.map((s) => {
          const active = s.key === activeKey;
          return (
            <li key={s.key} className="flex-1">
              <Link
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors ${active ? "text-crimson" : "text-mid"}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={s.key === "more" ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={active ? "drop-shadow-[0_0_8px_#ff2d55]" : ""}>
                  <path d={icons[s.key] ?? icons.more} />
                </svg>
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
