import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/server/db";
import { verifyAndFulfil } from "@/server/payments/fulfil";
import { esewaSignature } from "@/lib/payments/esewa";
import { safeEqual } from "@/server/crypto";

/**
 * Gateway return URL. The query string is only a hint about WHICH payment to check:
 * the result always comes from a server-to-server lookup (Khalti lookup / eSewa status API).
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/payments/[gateway]/callback">) {
  const { gateway } = await ctx.params;
  const q = req.nextUrl.searchParams;
  let paymentId: string | null = null;

  if (gateway === "khalti") {
    const pidx = q.get("pidx");
    const p = pidx ? await db.payment.findUnique({ where: { gateway_gatewayRef: { gateway: "KHALTI", gatewayRef: pidx } } }) : null;
    paymentId = p?.id ?? null;
  } else if (gateway === "esewa") {
    const data = q.get("data");
    if (data) {
      try {
        const d = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
        const msg = String(d.signed_field_names).split(",").map((f: string) => `${f}=${d[f]}`).join(",");
        if (safeEqual(esewaSignature(msg, process.env.ESEWA_SECRET_KEY ?? ""), String(d.signature))) paymentId = d.transaction_uuid;
      } catch {}
    } else {
      paymentId = q.get("payment"); // failure_url carries our id; verification decides the outcome
    }
  } else if (gateway === "mock") {
    paymentId = q.get("payment");
  }

  if (!paymentId) return NextResponse.json({ error: "unknown payment" }, { status: 400 });
  const pay = await db.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
  if (!pay) return NextResponse.json({ error: "unknown payment" }, { status: 404 });

  await verifyAndFulfil(pay.id).catch((e) => console.error("[payments] verify failed", pay.id, e));
  return NextResponse.redirect(new URL(`/${pay.order.locale}/checkout/${pay.orderId}`, req.url));
}
