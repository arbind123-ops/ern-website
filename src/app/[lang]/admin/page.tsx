import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { formatDate, formatNpr, formatNumber } from "@/lib/i18n/format";
import { db } from "@/server/db";
import { getCurrentUser, hasRole } from "@/server/auth/session";
import { reviewSquadAction } from "@/server/supporters/actions";
import { Badge, ButtonLink, GlassCard, StatTile } from "@/components/hud/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/admin">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).admin.title, robots: { index: false } } : {};
}

export default async function Admin({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <div className="py-10">
      <Suspense fallback={<GlassCard className="h-96 animate-pulse" />}>
        <AdminBody lang={lang} />
      </Suspense>
    </div>
  );
}

const payTone = { COMPLETED: "pitch", PENDING: "gold", INITIATED: "neutral", FAILED: "danger", REFUNDED: "cyan" } as const;
const entryTone = { PENDING_PAYMENT: "neutral", PAID: "gold", JOINED: "pitch", ELIMINATED: "danger", REMOVED: "danger" } as const;

/** Admin Command Center (ADM-01..03), RBAC-gated. */
async function AdminBody({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const user = await getCurrentUser();
  if (!hasRole(user, "LEAGUE_MODERATOR", "FUND_APPROVER", "CONTENT_EDITOR", "STORE_MANAGER")) {
    return (
      <GlassCard className="mx-auto max-w-md p-8 text-center">
        <Badge tone="crimson">RBAC</Badge>
        <h1 className="mt-4 font-display text-2xl font-bold">{t.admin.title}</h1>
        <p className="mt-2 text-sm text-mid">{t.admin.adminsOnly}</p>
        {!user && <ButtonLink href={`/${lang}/account`} className="mt-6">{t.nav.account}</ButtonLink>}
      </GlassCard>
    );
  }
  const dayStart = new Date(new Date().setUTCHours(0, 0, 0, 0) - (5 * 60 + 45) * 60_000);
  const [paidToday, revenue, failedToday, lastSync, payments, entries, squads, audit] = await Promise.all([
    db.order.count({ where: { status: "PAID", paidAt: { gte: dayStart } } }),
    db.order.aggregate({ where: { status: "PAID", paidAt: { gte: dayStart } }, _sum: { totalPaisa: true } }),
    db.payment.count({ where: { status: "FAILED", createdAt: { gte: dayStart } } }),
    db.auditLog.findFirst({ where: { action: "job.join_check" }, orderBy: { createdAt: "desc" } }),
    db.payment.findMany({ take: 12, orderBy: { createdAt: "desc" }, include: { order: true } }),
    db.leagueEntry.findMany({ take: 8, orderBy: { createdAt: "desc" }, include: { league: true, fplTeam: true } }),
    db.tournamentTeam.findMany({ where: { status: { not: "PENDING_PAYMENT" } }, take: 12, orderBy: { createdAt: "desc" }, include: { club: true, adminUser: true, _count: { select: { roster: true } } } }),
    db.auditLog.findMany({ take: 8, orderBy: { createdAt: "desc" } }),
  ]);
  const canReview = hasRole(user, "LEAGUE_MODERATOR");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><Badge tone="crimson">RBAC</Badge>{user!.roles.map((r) => <Badge key={r.id}>{r.role.replace("_", " ")}</Badge>)}</div>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">{t.admin.title}</h1>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t.admin.registrations} value={formatNumber(paidToday, lang)} />
        <StatTile label={t.admin.revenue} value={formatNpr(revenue._sum.totalPaisa ?? 0, lang)} tone="gold" />
        <StatTile label={t.admin.failed} value={formatNumber(failedToday, lang)} tone="crimson" />
        <StatTile label={t.admin.sync} value={lastSync ? formatDate(lastSync.createdAt.toISOString(), lang, true).split(",").pop()!.trim() : "–"} tone="pitch" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-semibold">{t.admin.squads}</h2>
          <div className="mt-3 space-y-2">
            {squads.length === 0 && <GlassCard className="p-4 text-sm text-mid">–</GlassCard>}
            {squads.map((s) => (
              <GlassCard key={s.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="truncate font-medium">{s.club.name}{!s.club.verified && <span className="ml-2 font-mono text-[10px] text-gold">NEW CLUB</span>}</div>
                  <div className="truncate text-xs text-mid">{s._count.roster} players · {s.adminUser.name} · {s.adminUser.phone}</div>
                </div>
                {s.status === "PENDING_VERIFICATION" && canReview ? (
                  <span className="flex shrink-0 gap-2">
                    <form action={reviewSquadAction.bind(null, s.id, true)}><button className="h-9 rounded-lg border border-pitch/40 px-3 text-xs text-pitch hover:bg-pitch/10">{t.admin.approve}</button></form>
                    <form action={reviewSquadAction.bind(null, s.id, false)}><button className="h-9 rounded-lg border border-stroke px-3 text-xs text-mid hover:text-danger">{t.admin.reject}</button></form>
                  </span>
                ) : (
                  <Badge tone={s.status === "APPROVED" ? "pitch" : s.status === "REJECTED" ? "danger" : "gold"}>{s.status.replace("_", " ").toLowerCase()}</Badge>
                )}
              </GlassCard>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold">{t.admin.entries}</h2>
          <div className="mt-3 space-y-2">
            {entries.length === 0 && <GlassCard className="p-4 text-sm text-mid">–</GlassCard>}
            {entries.map((e) => (
              <GlassCard key={e.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><div className="truncate font-medium">{e.fplTeam.teamName} <span className="font-mono text-xs text-low">#{e.fplTeam.fplEntryId}</span></div><div className="truncate text-xs text-mid">{e.league.nameEn} · {formatDate(e.createdAt.toISOString(), lang, true)}</div></div>
                <Badge tone={entryTone[e.status]}>{e.status.replace("_", " ").toLowerCase()}</Badge>
              </GlassCard>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="font-display text-xl font-semibold">{t.admin.reconciliation}</h2>
          <div className="glass mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="border-b border-stroke">
                {[t.admin.ref, t.admin.gateway, t.admin.status].map((h) => <th key={h} scope="col" className="hud-label px-4 py-3">{h}</th>)}
                <th scope="col" className="hud-label px-4 py-3 text-right">NPR</th>
              </tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{p.gatewayRef ?? p.id}<div className="text-low">{p.order.receiptNo ?? ""} {formatDate(p.createdAt.toISOString(), lang, true)}</div></td>
                    <td className="px-4 py-3">{p.gateway}</td>
                    <td className="px-4 py-3"><Badge tone={payTone[p.status]}>{p.status.toLowerCase()}</Badge></td>
                    <td className="px-4 py-3 text-right font-mono tabular">{formatNpr(p.amountPaisa, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold">{t.admin.audit}</h2>
          <ol className="mt-3 space-y-3 border-l border-stroke pl-4">
            {audit.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border border-cyan bg-void" />
                <div className="font-mono text-sm">{a.action}</div>
                <div className="font-mono text-[11px] text-low">{a.entity} {a.entityId.slice(0, 10)} · {formatDate(a.createdAt.toISOString(), lang, true)}</div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
