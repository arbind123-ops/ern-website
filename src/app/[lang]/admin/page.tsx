import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { adminStats, auditLog, clubRegistrations, joinFlags, payments, recentEntries } from "@/lib/data/admin";
import { Badge, GlassCard, StatTile } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/admin">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).admin.title, robots: { index: false } } : {};
}

const tone = { verified: "pitch", pending: "gold", mismatch: "danger", failed: "danger" } as const;

/**
 * Admin Command Center preview (ADM-01..03). In production this route is
 * RBAC-gated with 2FA and reads live Payment / SyncRun / AuditLog rows.
 */
export default async function Admin({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <div className="py-10">
      <div className="flex flex-wrap items-center gap-3"><Badge tone="crimson">RBAC · 2FA</Badge><Badge>Super Admin (preview)</Badge></div>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">{t.admin.title}</h1>
      <p className="mt-2 text-mid">{t.admin.body}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t.admin.registrations} value={formatNumber(adminStats.registrationsToday, lang)} delta={{ text: "+12 vs yesterday", up: true }} />
        <StatTile label={t.admin.revenue} value={formatNpr(adminStats.revenueTodayPaisa, lang)} tone="gold" />
        <StatTile label={t.admin.failed} value={formatNumber(adminStats.failedPayments, lang)} tone="crimson" />
        <StatTile label={t.admin.sync} value={t.admin.healthy} tone="pitch" delta={{ text: `${adminStats.syncMinutesAgo} min ago`, up: true }} />
      </div>


      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-semibold">{lang === "ne" ? "हालका एफपीएल दर्ता" : "Latest FPL entries"}</h2>
          <div className="mt-3 space-y-2">
            {recentEntries.map((e) => (
              <GlassCard key={e.team} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><div className="truncate font-medium">{e.team}</div><div className="truncate text-xs text-mid">{e.league} · {formatDate(e.at, lang, true)}</div></div>
                <Badge tone={e.status.startsWith("paid") ? "gold" : "pitch"}>{e.status}</Badge>
              </GlassCard>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold">{lang === "ne" ? "समर्थक लिग: क्लब दर्ता" : "Supporters League: club squads"}</h2>
          <div className="mt-3 space-y-2">
            {clubRegistrations.map((c) => (
              <GlassCard key={c.club} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><div className="truncate font-medium">{c.club}</div><div className="truncate text-xs text-mid">{c.players} {lang === "ne" ? "खेलाडी" : "players"} · {c.paid ? (lang === "ne" ? "भुक्तानी भयो" : "fee paid") : "unpaid"} · {formatDate(c.at, lang)}</div></div>
                {c.status === "approved" ? <Badge tone="pitch">approved</Badge> : (
                  <span className="flex shrink-0 gap-2">
                    <button className="h-9 rounded-lg border border-pitch/40 px-3 text-xs text-pitch hover:bg-pitch/10">{lang === "ne" ? "स्वीकृत" : "Approve"}</button>
                    <button className="h-9 rounded-lg border border-stroke px-3 text-xs text-mid hover:text-hi">{lang === "ne" ? "रोस्टर" : "Roster"}</button>
                  </span>
                )}
              </GlassCard>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="font-display text-xl font-semibold">{t.admin.reconciliation}</h2>
          <div className="glass mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead><tr className="border-b border-stroke">
                {[t.admin.ref, t.admin.gateway, t.admin.status].map((h) => <th key={h} scope="col" className="hud-label px-4 py-3">{h}</th>)}
                <th scope="col" className="hud-label px-4 py-3 text-right">NPR</th>
              </tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.ref} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{p.ref}<div className="text-low">{formatDate(p.at, lang, true)}</div></td>
                    <td className="px-4 py-3">{p.gateway}</td>
                    <td className="px-4 py-3"><Badge tone={tone[p.status]}>{p.status}</Badge></td>
                    <td className="px-4 py-3 text-right font-mono tabular">{formatNpr(p.amountPaisa, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="space-y-6">
          <section>
            <h2 className="font-display text-xl font-semibold">{t.admin.flags}</h2>
            <div className="mt-3 space-y-2">
              {joinFlags.map((f) => (
                <GlassCard key={f.team} className="flex items-center justify-between p-4">
                  <div><div className="font-medium">{f.team}</div><div className="text-xs text-mid">{f.league} · {f.hours}h</div></div>
                  <Badge tone={f.issue === "paid-not-joined" ? "gold" : "danger"}>{f.issue}</Badge>
                </GlassCard>
              ))}
            </div>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold">{t.admin.audit}</h2>
            <ol className="mt-3 space-y-3 border-l border-stroke pl-4">
              {auditLog.map((a, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border border-cyan bg-void" />
                  <div className="text-sm">{a.action}</div>
                  <div className="font-mono text-[11px] text-low">{a.who} · {formatDate(a.at, lang, true)}</div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <p className="mt-6 font-mono text-xs text-low">Sample data.</p>
    </div>
  );
}
