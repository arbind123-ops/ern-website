"use client";
import { useSyncExternalStore } from "react";

// One shared 1s clock; null on the server so markup stays stable.
const subscribeClock = (cb: () => void) => { const t = setInterval(cb, 1000); return () => clearInterval(t); };
const nowSecond = () => Math.floor(Date.now() / 1000) * 1000;

const NE = "०१२३४५६७८९";
const nep = (s: string) => s.replace(/\d/g, (d) => NE[+d]);

/** Segmented HUD digits for GW deadlines (PRD 5.4). */
export function Countdown({ to, locale, labels }: { to: string; locale: "en" | "ne"; labels: [string, string, string, string] }) {
  const now = useSyncExternalStore<number | null>(subscribeClock, nowSecond, () => null);
  const diff = now === null ? null : Math.max(0, new Date(to).getTime() - now);
  const parts = diff === null ? [null, null, null, null] : [
    Math.floor(diff / 86400000),
    Math.floor(diff / 3600000) % 24,
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60,
  ];
  return (
    <div className="flex gap-2" role="timer" aria-live="off">
      {parts.map((p, i) => {
        const s = p === null ? "--" : String(p).padStart(2, "0");
        return (
          <div key={i} className="flex min-w-14 flex-col items-center rounded-lg border border-stroke bg-black/40 px-2 py-2">
            <span className="font-mono text-2xl font-semibold tabular text-hi">{locale === "ne" ? nep(s) : s}</span>
            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-low">{labels[i]}</span>
          </div>
        );
      })}
    </div>
  );
}
