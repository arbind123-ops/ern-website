import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { sampleStandings } from "@/lib/data/leagues";
import { Badge, Button, GlassCard, LiveChip, Meter, StatTile } from "@/components/hud/primitives";
import { Countdown } from "@/components/hud/Countdown";
import { StandingsTable } from "@/components/hud/StandingsTable";

export const metadata: Metadata = { title: "Design system", robots: { index: false } };

const colors = [
  ["--bg-void", "#07090D", "Page background"], ["--bg-surface", "#0E131B", "Base cards, dock"],
  ["--crimson-500", "#FF2D55", "Primary accent, CTAs, live"], ["--pitch-500", "#00E58F", "Success, rank up, paid"],
  ["--gold-400", "#FFC83D", "Winners, badges, fund"], ["--cyan-400", "#3AD4FF", "Data highlights, links"],
  ["--danger-500", "#FF5A3D", "Errors, rank down"], ["--text-hi", "#F4F6FA", "Primary text"],
  ["--text-mid", "#A7B0C0", "Secondary text"], ["--text-low", "#6B7487", "Captions"],
];

/** Living style guide for the Stadium HUD tokens and components (PRD section 5). */
export default async function Design({ params }: PageProps<"/[lang]/design">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <div className="space-y-14 py-10">
      <header>
        <div className="hud-label text-cyan">ERN · Stadium HUD v0.1</div>
        <h1 className="mt-2 font-display text-5xl font-bold tracking-tight">Design system</h1>
        <p className="mt-3 max-w-2xl text-mid">Dark surfaces, thin glowing edges and broadcast readouts. Neon stays under 10% of any screen. Hues are provisional until matched to ERN&apos;s logo and jersey.</p>
      </header>

      <section>
        <h2 className="font-display text-2xl font-semibold">Colour</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {colors.map(([name, hex, use]) => (
            <div key={name} className="glass overflow-hidden">
              <div className="h-16" style={{ background: hex }} />
              <div className="p-3"><div className="font-mono text-xs">{name}</div><div className="font-mono text-xs text-mid">{hex}</div><div className="mt-1 text-xs text-low">{use}</div></div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold">Type</h2>
        <GlassCard className="mt-4 space-y-5 p-6">
          <div><div className="hud-label">Display · Space Grotesk / Mukta 700</div><div className="font-display text-5xl font-bold tracking-tight">Football. Fantasy. Family.</div><div className="font-display text-4xl font-bold">फुटबल। फ्यान्टेसी। परिवार।</div></div>
          <div><div className="hud-label">Body · Inter / Noto Sans Devanagari 16px</div><p className="max-w-prose">Join an ERN league in under three minutes and get your league code on the spot.</p><p lang="ne" className="max-w-prose leading-[1.75]">तीन मिनेटभित्र ERN लिगमा दर्ता गर्नुहोस् र लिग कोड तुरुन्तै पाउनुहोस्।</p></div>
          <div><div className="hud-label">Data · JetBrains Mono, tabular</div><div className="font-mono text-2xl tabular">GW16 · 1,012 PTS · ▲3</div></div>
        </GlassCard>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold">Components</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <GlassCard className="space-y-4 p-6">
            <div className="hud-label">Buttons, chips, badges</div>
            <div className="flex flex-wrap gap-3"><Button>Join a league</Button><Button variant="outline">Standings</Button><Button variant="ghost">Cancel</Button></div>
            <div className="flex flex-wrap items-center gap-2"><LiveChip /><Badge tone="crimson">Paid</Badge><Badge tone="gold">Winner</Badge><Badge tone="pitch">Verified</Badge><Badge tone="cyan">Phase 2</Badge><Badge tone="danger">Mismatch</Badge></div>
            <div className="hud-label pt-2">Countdown</div>
            <Countdown to="2026-12-12T11:00:00Z" locale={lang} labels={["days", "hrs", "min", "sec"]} />
            <div className="hud-label pt-2">Meter</div>
            <Meter value={812} max={1000} />
          </GlassCard>
          <div className="grid grid-cols-2 gap-3 self-start">
            <StatTile label="GW points" value="98" delta={{ text: "14 vs GW15", up: true }} tone="gold" />
            <StatTile label="Overall rank" value="41,203" delta={{ text: "2,110", up: false }} />
            <StatTile label="Paid entrants" value="1,240" tone="cyan" />
            <StatTile label="Fund raised" value="NPR 3.85L" tone="pitch" />
          </div>
        </div>
        <div className="mt-4"><StandingsTable rows={sampleStandings("ramailo-500").slice(0, 5)} labels={{ rank: t.fpl.rank, team: t.fpl.team, gw: t.fpl.gwPts, total: t.fpl.total }} /></div>
      </section>
    </div>
  );
}
