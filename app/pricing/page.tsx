import { getCurrentUser } from "@/lib/session";
import { PLANS, getEffectivePlanTier } from "@/lib/plans";
import CheckoutButton from "@/components/CheckoutButton";
import Link from "next/link";

export const metadata = { title: "Pricing — PeerReview" };

export default async function PricingPage() {
  const user = await getCurrentUser();
  const currentTier = user ? getEffectivePlanTier(user) : "FREE";

  return (
    <div className="max-w-4xl mx-auto px-5 py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-center mb-2">Pay once. Keep it.</h1>
      <p className="text-inkmuted text-center mb-12 max-w-lg mx-auto">
        No monthly charge, no renewal date to remember. Free covers the basics if you just want
        to try it out. Ninety-nine rupees unlocks everything, forever.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {Object.values(PLANS).map((plan) => {
          const isCurrent = currentTier === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`border rounded-lg p-6 flex flex-col ${
                plan.tier === "LIFETIME" ? "border-accent2/40 bg-accent-gradient-soft" : "border-line bg-paperdim"
              }`}
            >
              <h2 className="font-display text-xl font-semibold">{plan.name}</h2>
              <p className="text-sm text-inkmuted mt-1 mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="font-display text-3xl font-semibold">
                  {plan.priceRupees === 0 ? "Free" : `₹${plan.priceRupees}`}
                </span>
                {plan.priceRupees > 0 && <span className="text-inkmuted text-sm"> one time</span>}
              </div>

              <ul className="space-y-2 text-sm text-inkmuted mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-add">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <span className="text-center text-sm py-2.5 rounded-full border border-line text-inkmuted">
                  {plan.tier === "LIFETIME" ? "You have this" : "Current plan"}
                </span>
              ) : plan.tier === "FREE" ? (
                user ? null : (
                  <Link
                    href="/register"
                    className="text-center bg-accent-gradient text-bg px-4 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity"
                  >
                    Get started free
                  </Link>
                )
              ) : user ? (
                <CheckoutButton
                  tier="LIFETIME"
                  label="Get lifetime access"
                  userName={user.name}
                  userEmail={user.email}
                />
              ) : (
                <Link
                  href={`/login?from=/pricing`}
                  className="text-center bg-accent-gradient text-bg px-4 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity"
                >
                  Log in to upgrade
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-textFaint text-center mt-10">
        Payments go through Razorpay. We never see or store your card details, and there's
        nothing recurring to cancel later.
      </p>
    </div>
  );
}
