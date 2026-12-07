import { getCurrentUser } from "@/lib/session";
import { PLANS, getEffectivePlanTier } from "@/lib/plans";
import CheckoutButton from "@/components/CheckoutButton";
import Link from "next/link";

export const metadata = { title: "Pricing — PeerReview" };

export default async function PricingPage() {
  const user = await getCurrentUser();
  const currentTier = user ? getEffectivePlanTier(user) : "FREE";

  return (
    <div className="max-w-4xl mx-auto px-5 py-16 sm:py-20">
      <div className="text-center max-w-xl mx-auto">
        <p className="eyebrow">Pricing</p>
        <h1 className="text-display-md sm:text-display-lg mt-3">Pay once. Keep it.</h1>
        <p className="text-body-lg text-textMuted mt-5">
          No monthly charge, no renewal date to remember. Free covers the basics if you just want
          to try it out. Ninety-nine rupees unlocks everything, forever.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 max-w-2xl mx-auto mt-14">
        {Object.values(PLANS).map((plan) => {
          const isCurrent = currentTier === plan.tier;
          const isPaid = plan.tier === "LIFETIME";

          return (
            <div
              key={plan.tier}
              /* The paid plan is raised and lit from the top edge rather than
                 outlined in a brand colour. Elevation is a quieter way to say
                 "this is the one" and it survives on any background. */
              className={`relative panel p-6 flex flex-col ${
                isPaid ? "bg-surface2 shadow-lifted" : ""
              }`}
            >
              {isPaid && (
                <span className="badge badge-signal absolute -top-2.5 left-6">Recommended</span>
              )}

              <h2 className="text-title-lg">{plan.name}</h2>
              <p className="text-body-sm text-textMuted mt-1.5">{plan.description}</p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="num text-display-md">
                  {plan.priceRupees === 0 ? "Free" : `₹${plan.priceRupees}`}
                </span>
                {plan.priceRupees > 0 && (
                  <span className="text-body-sm text-textMuted">one time</span>
                )}
              </div>

              <div className="seam my-6" />

              <ul className="space-y-3 text-body-sm text-textMuted flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <svg
                      className="w-4 h-4 mt-0.5 shrink-0 text-signal"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {isCurrent ? (
                  <span className="btn btn-secondary btn-block cursor-default text-textMuted">
                    {isPaid ? "You have this" : "Current plan"}
                  </span>
                ) : plan.tier === "FREE" ? (
                  user ? null : (
                    <Link href="/register" className="btn btn-secondary btn-block">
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
                  <Link href="/login?from=/pricing" className="btn btn-primary btn-block">
                    Log in to upgrade
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-caption text-textFaint text-center mt-12 max-w-md mx-auto leading-relaxed">
        Payments go through Razorpay. We never see or store your card details, and there is nothing
        recurring to cancel later.
      </p>
    </div>
  );
}
