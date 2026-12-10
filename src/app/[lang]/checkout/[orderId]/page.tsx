import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { formatDate, formatNpr } from "@/lib/i18n/format";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { recheckOrderAction } from "@/server/payments/recheckAction";
import { ButtonLink, GlassCard } from "@/components/hud/primitives";

export default function CheckoutResult({ params }: PageProps<"/[lang]/checkout/[orderId]">) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-12">
      <Suspense fallback={<GlassCard className="h-72 w-full max-w-md animate-pulse" />}>
        <Result params={params} />
      </Suspense>
    </div>
  );
}

async function Result({ params }: { params: Promise<{ lang: string; orderId: string }> }) {
  const { lang: l, orderId } = await params;
  if (!hasLocale(l)) notFound();
  const lang: Locale = l;
  const t = getDictionary(lang);
  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/account`);
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { leagueEntry: { include: { league: true, fplTeam: true } }, clubSquad: { include: { club: true, tournament: true, roster: true } }, payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order || order.userId !== user.id) notFound();
  const pay = order.payments[0];
  const paid = order.status === "PAID";
  const pending = !paid && pay?.status !== "FAILED" && order.status !== "FAILED";
  const entry = order.leagueEntry;
  const squad = order.clubSquad;

  return (
    <GlassCard className="corner-brackets w-full max-w-md p-6 text-center">
      {paid ? (
        <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-pitch/40 bg-pitch/15 text-2xl text-pitch shadow-[0_0_24px_-4px_#00e58f]">✓</div>
      ) : (
        <div className={`mx-auto flex size-14 items-center justify-center rounded-full border text-2xl ${pending ? "border-gold/40 bg-gold/10 text-gold" : "border-danger/40 bg-danger/10 text-danger"}`}>{pending ? "…" : "×"}</div>
      )}
      <h1 className="mt-3 font-display text-2xl font-bold">
        {paid ? (squad ? t.supporters.regDone : t.fpl.success) : pending ? (lang === "ne" ? "भुक्तानी प्रक्रियामा" : "Payment pending") : (lang === "ne" ? "भुक्तानी असफल" : "Payment failed")}
      </h1>
      <p className="mt-1 text-sm text-mid">{order.description}</p>

      {paid && entry && entry.league.type === "SURVIVAL" && <p className="mt-4 rounded-xl border border-pitch/25 bg-pitch/[0.06] p-4 text-sm text-pitch">{t.fpl.survivalDone}</p>}
      {paid && entry && entry.league.type === "CLASSIC" && (
        <>
          <p className="mt-4 text-sm text-mid">{entry.status === "JOINED" ? t.account.joined : t.fpl.classicDone}</p>
          {entry.league.joinCode && entry.status !== "JOINED" && (
            <>
              <a href={`https://fantasy.premierleague.com/leagues/auto-join/${entry.league.joinCode}`} target="_blank" rel="noreferrer" className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-crimson font-semibold text-white hover:bg-crimson-deep">{t.fpl.joinOneTap} ↗</a>
              <div className="mt-3 rounded-xl border border-stroke bg-black/40 p-3">
                <div className="hud-label">{t.fpl.yourCode}</div>
                <div className="mt-1 select-all font-mono text-2xl font-semibold tracking-[0.2em] text-gold">{entry.league.joinCode}</div>
              </div>
            </>
          )}
        </>
      )}
      {paid && squad && <p className="mt-4 text-sm text-mid">{t.supporters.regDoneBody}</p>}
      {!paid && pending && (
        <form action={recheckOrderAction.bind(null, order.id)} className="mt-4">
          <p className="text-sm text-mid">{lang === "ne" ? "प्रमाणित नभएसम्म केही जारी गरिँदैन।" : "Nothing is released until the gateway confirms the payment."}</p>
          <button className="mt-3 h-11 w-full rounded-xl border border-gold/40 text-sm text-gold hover:bg-gold/10">{lang === "ne" ? "फेरि जाँच्नुहोस्" : "Check again"}</button>
        </form>
      )}
      {!paid && !pending && (
        <p className="mt-4 text-sm text-mid">{lang === "ne" ? "तपाईंबाट पैसा काटिएको छैन। फेरि प्रयास गर्नुहोस्।" : "You have not been charged. Please try again."}</p>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-y-1 text-left font-mono text-xs">
        <dt className="text-low">{t.impact.amount}</dt><dd className="text-right">{formatNpr(order.totalPaisa, lang)}</dd>
        {order.receiptNo && (<><dt className="text-low">{t.fpl.receipt}</dt><dd className="text-right">{order.receiptNo}</dd></>)}
        {pay && (<><dt className="text-low">Ref</dt><dd className="truncate text-right">{pay.gatewayRef}</dd></>)}
        {order.paidAt && (<><dt className="text-low">{t.impact.date}</dt><dd className="text-right">{formatDate(order.paidAt.toISOString(), lang, true)}</dd></>)}
      </dl>
      <div className="mt-5 grid gap-2">
        <ButtonLink href={`/${lang}/account`} variant="outline">{t.account.title} →</ButtonLink>
        {!paid && !pending && <Link href={entry ? `/${lang}/fpl/leagues/${entry.league.slug}` : `/${lang}/supporters/register`} className="text-sm text-cyan hover:underline">{t.fpl.pay}</Link>}
      </div>
    </GlassCard>
  );
}
