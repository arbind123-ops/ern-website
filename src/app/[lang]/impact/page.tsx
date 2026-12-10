import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { beneficiaries, fundTotals, ledger } from "@/lib/data/fund";
import { Badge, GlassCard, Meter, StatTile } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/impact">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).impact.title } : {};
}

/** Fund impact dashboard + beneficiary stories (FUND-01, FUND-02). */
export default async function Impact({ params }: PageProps<"/[lang]/impact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const balance = fundTotals.raisedPaisa - fundTotals.disbursedPaisa;
  return (
    <div className="py-10">
      <div className="hud-label text-gold">{t.impact.titleNe}</div>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">{t.impact.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-mid">{t.impact.body}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t.impact.raised} value={formatNpr(fundTotals.raisedPaisa, lang)} tone="gold" />
        <StatTile label={t.impact.disbursed} value={formatNpr(fundTotals.disbursedPaisa, lang)} tone="pitch" />
        <StatTile label={t.impact.balance} value={formatNpr(balance, lang)} tone="cyan" />
        <StatTile label={t.impact.beneficiaries} value={formatNumber(beneficiaries.length, lang)} />
      </div>

      <GlassCard className="mt-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="hud-label">{t.impact.milestone}</span>
          <span className="font-mono text-sm tabular text-gold">{formatNpr(fundTotals.raisedPaisa, lang)} / {formatNpr(fundTotals.milestonePaisa, lang)}</span>
        </div>
        <div className="mt-3"><Meter value={fundTotals.raisedPaisa} max={fundTotals.milestonePaisa} tone="gold" /></div>
      </GlassCard>

      <h2 className="mt-12 font-display text-2xl font-semibold">{t.impact.stories}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {beneficiaries.map((b) => (
          <GlassCard key={b.id} className="p-5">
            <Badge tone="gold">{b.kind[lang]}</Badge>
            <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{b.name[lang]}</h3>
            <p className="mt-1 text-sm text-mid">{b.purpose[lang]}</p>
            <div className="mt-4 flex items-end justify-between border-t border-stroke pt-3">
              <span className="font-display text-xl font-bold tabular text-pitch">{formatNpr(b.amountPaisa, lang)}</span>
              <span className="font-mono text-xs text-low">{formatDate(b.date, lang)}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl font-semibold">{t.impact.ledger}</h2>
      <div className="glass mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-stroke">
              {[t.impact.date, t.impact.source, t.impact.note].map((h) => <th key={h} scope="col" className="hud-label px-4 py-3">{h}</th>)}
              <th scope="col" className="hud-label px-4 py-3 text-right">{t.impact.amount}</th>
            </tr>
          </thead>
          <tbody>
            {ledger.map((x) => (
              <tr key={x.id} className="border-b border-white/5 last:border-0">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-mid">{formatDate(x.date, lang)}</td>
                <td className="px-4 py-3"><Badge tone={x.direction === "in" ? "pitch" : "gold"}>{x.direction === "in" ? t.impact.in : t.impact.out}</Badge> <span className="ml-1">{x.source[lang]}</span></td>
                <td className="px-4 py-3 text-mid">{x.note[lang]}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-right font-mono tabular ${x.direction === "in" ? "text-pitch" : "text-gold"}`}>{x.direction === "in" ? "+" : "−"}{formatNpr(x.amountPaisa, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GlassCard className="mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-sm text-mid">{t.impact.donateSoon}</p>
        <Badge tone="cyan">{t.home.comingPhase2}</Badge>
      </GlassCard>
      <p className="mt-4 font-mono text-xs text-low">Sample figures. Real data comes from the append-only fund ledger.</p>
    </div>
  );
}
