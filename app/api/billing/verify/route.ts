import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to complete checkout." }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit(`verify-payment:${user.id}:${ip}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const subscription = await prisma.subscription.findUnique({
    where: { razorpayOrderId: razorpay_order_id },
  });

  if (!subscription || subscription.userId !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (subscription.status === "PAID") {
    // Already processed (e.g. a duplicate client callback) — respond
    // success without doing anything twice.
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  const valid = verifyRazorpaySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "FAILED" },
    });
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }

  const now = new Date();

  // Lifetime access — no expiresAt. See lib/plans.ts#getEffectivePlanTier
  // for how a null expiresAt on a LIFETIME user is distinguished from a
  // free user (it's planTier that decides, not the null itself).
  await prisma.$transaction([
    prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: "PAID",
        razorpayPaymentId: razorpay_payment_id,
        startsAt: now,
        expiresAt: null,
      },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        planTier: subscription.tier,
        planExpiresAt: null,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, tier: subscription.tier });
}
