"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./nav";

export function NavLinks({ items, soonLabel }: { items: NavItem[]; soonLabel: string }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
      {items.map((it) => {
        const active = pathname.startsWith(it.href);
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${active ? "text-hi" : "text-mid hover:text-hi"}`}
          >
            {it.label}
            {it.soon && <span className="rounded bg-white/5 px-1 font-mono text-[9px] uppercase tracking-wider text-low">{soonLabel}</span>}
            {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-crimson shadow-[0_0_12px_#ff2d55]" />}
          </Link>
        );
      })}
    </nav>
  );
}
