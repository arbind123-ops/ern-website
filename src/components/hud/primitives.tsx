import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

export function GlassCard({ className, hover, children, ...rest }: ComponentProps<"div"> & { hover?: boolean }) {
  return (
    <div className={cx("glass", hover && "glass-hover", className)} {...rest}>
      {children}
    </div>
  );
}

export function LiveChip({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-pitch/30 bg-pitch/10 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] text-pitch">
      <span className="size-2 rounded-full bg-pitch animate-live" aria-hidden />
      {label}
    </span>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "crimson" | "gold" | "cyan" | "pitch" | "danger" }) {
  const tones = {
    neutral: "border-stroke bg-white/5 text-mid",
    crimson: "border-crimson/30 bg-crimson/10 text-crimson",
    gold: "border-gold/30 bg-gold/10 text-gold",
    cyan: "border-cyan/30 bg-cyan/10 text-cyan",
    pitch: "border-pitch/30 bg-pitch/10 text-pitch",
    danger: "border-danger/30 bg-danger/10 text-danger",
  } as const;
  return <span className={cx("inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider", tones[tone])}>{children}</span>;
}

type BtnProps = { variant?: "primary" | "ghost" | "outline"; size?: "md" | "lg"; className?: string };
const btn = ({ variant = "primary", size = "md", className }: BtnProps) =>
  cx(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-[transform,background,box-shadow] duration-[120ms] ease-[var(--ease-hud)] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
    size === "lg" ? "h-12 px-6 text-base" : "h-11 px-4 text-sm",
    variant === "primary" && "bg-crimson text-white hover:bg-crimson-deep shadow-[0_0_24px_-6px_rgba(255,45,85,0.7)]",
    variant === "outline" && "border border-white/15 bg-white/5 text-hi hover:border-cyan/50 hover:bg-cyan/5",
    variant === "ghost" && "text-mid hover:text-hi hover:bg-white/5",
    className,
  );

export function Button({ variant, size, className, ...rest }: ComponentProps<"button"> & BtnProps) {
  return <button className={btn({ variant, size, className })} {...rest} />;
}
export function ButtonLink({ variant, size, className, ...rest }: ComponentProps<typeof Link> & BtnProps) {
  return <Link className={btn({ variant, size, className })} {...rest} />;
}

export function StatTile({ label, value, delta, tone = "hi" }: { label: string; value: ReactNode; delta?: { text: string; up: boolean }; tone?: "hi" | "gold" | "pitch" | "cyan" | "crimson" }) {
  const color = { hi: "text-hi", gold: "text-gold", pitch: "text-pitch", cyan: "text-cyan", crimson: "text-crimson" }[tone];
  return (
    <GlassCard className="p-4">
      <div className="hud-label">{label}</div>
      <div className={cx("mt-2 font-display text-3xl font-bold tabular leading-none tracking-tight", color)}>{value}</div>
      {delta && (
        <div className={cx("mt-2 font-mono text-xs tabular", delta.up ? "text-pitch" : "text-danger")}>
          {delta.up ? "▲" : "▼"} {delta.text}
        </div>
      )}
    </GlassCard>
  );
}

export function SectionHead({ title, href, linkLabel, kicker }: { title: string; href?: string; linkLabel?: string; kicker?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {kicker && <div className="hud-label mb-1 text-cyan">{kicker}</div>}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-balance">{title}</h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-sm font-medium text-cyan hover:underline underline-offset-4">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function MockBanner({ text }: { text: string }) {
  return (
    <div role="note" className="border-b border-gold/20 bg-gold/10 px-4 py-1.5 text-center font-mono text-[11px] tracking-wide text-gold">
      {text}
    </div>
  );
}

export function Movement({ rank, lastRank }: { rank: number; lastRank: number }) {
  const d = lastRank - rank;
  if (d === 0) return <span className="font-mono text-xs text-low" aria-label="no change">–</span>;
  return (
    <span className={cx("font-mono text-xs tabular", d > 0 ? "text-pitch" : "text-danger")} aria-label={d > 0 ? `up ${d}` : `down ${-d}`}>
      {d > 0 ? "▲" : "▼"}
      {Math.abs(d)}
    </span>
  );
}

export function Meter({ value, max, tone = "crimson" }: { value: number; max: number; tone?: "crimson" | "gold" | "pitch" | "cyan" }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const bg = { crimson: "bg-crimson", gold: "bg-gold", pitch: "bg-pitch", cyan: "bg-cyan" }[tone];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/8" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("h-full rounded-full", bg)} style={{ width: `${pct}%`, boxShadow: "0 0 12px currentColor" }} />
    </div>
  );
}
