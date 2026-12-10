import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/config";
import { formatNpr } from "@/lib/i18n/format";
import { db } from "@/server/db";
import { paymentsLive } from "@/server/payments/gateways";
import { mockGatewayAction } from "@/server/payments/mockActions";
import { GlassCard } from "@/components/hud/primitives";

/** Stand-in for the Khalti / eSewa payment page while merchant keys are not configured. */
export default async function MockGateway({ params, searchParams }: PageProps<"/[lang]/checkout/mock">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-12">
      <Suspense fallback={<GlassCard className="h-64 w-full max-w-md animate-pulse" />}>
        <MockBody lang={lang} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MockBody({ lang, searchParams }: { lang: "en" | "ne"; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (paymentsLive()) notFound();
  const id = (await searchParams).payment;
  if (typeof id !== "string") notFound();
  const pay = await db.payment.findUnique({ where: { id }, include: { order: true } });
  if (!pay) notFound();
  const requested = ((pay.raw ?? {}) as { requested?: string }).requested === "esewa" ? "eSewa" : "Khalti";
  const act = mockGatewayAction.bind(null, pay.id);
  return (
    <GlassCard className="corner-brackets w-full max-w-md p-6">
      <div className="font-mono text-[11px] uppercase tracking-wider text-gold">Test gateway · no real money</div>
      <h1 className="mt-2 font-display text-2xl font-bold">{requested} (simulated)</h1>
      <p className="mt-1 text-sm text-mid">{pay.order.description}</p>
      <div className="mt-5 rounded-xl border border-stroke bg-black/40 p-4">
        <div className="hud-label">Amount</div>
        <div className="mt-1 font-display text-3xl font-bold tabular text-crimson">{formatNpr(pay.amountPaisa, lang)}</div>
      </div>
      <div className="mt-5 grid gap-2">
        <form action={act.bind(null, "completed")}><button className="h-12 w-full rounded-xl bg-pitch font-semibold text-void">Pay successfully</button></form>
        <form action={act.bind(null, "pending")}><button className="h-11 w-full rounded-xl border border-gold/40 text-sm text-gold">Leave payment pending</button></form>
        <form action={act.bind(null, "failed")}><button className="h-11 w-full rounded-xl border border-danger/40 text-sm text-danger">Cancel / fail</button></form>
      </div>
      <p className="mt-4 text-xs text-low">Set PAYMENTS_MODE=live with Khalti and eSewa keys to use the real gateways.</p>
    </GlassCard>
  );
}
