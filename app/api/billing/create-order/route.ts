import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";
import { PLANS, getEffectivePlanTier } from "@/lib/plans";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to upgrade your plan." }, { status: 401 });
  }

  // Each call here hits Razorpay's API and writes a Subscription row —
  // cheap for a real user clicking "upgrade" a couple times, not
  // something that should be callable in a tight loop.
  const ip = getClientIp(req);
  const rate = await checkRateLimit(`create-order:${user.id}:${ip}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  if (getEffectivePlanTier(user) === "LIFETIME") {
    return NextResponse.json({ error: "You already have lifetime access." }, { status: 400 });
  }

  const { tier } = await req.json();
  if (tier !== "LIFETIME") {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  }

  const plan = PLANS.LIFETIME;
  const amountPaise = plan.priceRupees * 100;

  let order;
  try {
    order = await createRazorpayOrder(amountPaise, `sub_${user.id}_${Date.now()}`);
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    const message = err instanceof Error ? err.message : "Couldn't start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  await prisma.subscription.create({
    data: {
      userId: user.id,
      tier: "LIFETIME",
      razorpayOrderId: order.id,
      amountPaise,
      status: "CREATED",
    },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    planName: plan.name,
  });
}
