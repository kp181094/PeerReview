import { getCurrentUser } from "@/lib/session";
import { getEffectivePlanTier, getPlanConfig } from "@/lib/plans";
import { TEMPLATES, isTemplateUnlocked } from "@/lib/resume-builder/templates";
import TemplateGalleryCard from "@/components/resume-builder/TemplateGalleryCard";
import Link from "next/link";

export const metadata = { title: "Resume Templates — PeerReview" };

export default async function TemplatesPage() {
  const user = await getCurrentUser();
  const tier = user ? getEffectivePlanTier(user) : "FREE";
  const plan = getPlanConfig(tier);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl font-semibold mb-1">Build a resume from a template</h1>
      <p className="text-inkmuted text-sm mb-2 max-w-xl">
        Pick a layout, fill in your details, and watch the PDF update as you type. Download it
        when it looks right, or save it into PeerReview to get it reviewed too.
      </p>
      <p className="text-xs text-textFaint mb-8">
        Your {plan.name} plan unlocks {plan.templateAccess} of {TEMPLATES.length} templates.{" "}
        {tier !== "LIFETIME" && (
          <Link href="/pricing" className="text-accent-light hover:underline">Get all of them for ₹99 →</Link>
        )}
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {TEMPLATES.map((t) => (
          <TemplateGalleryCard
            key={t.id}
            templateId={t.id}
            name={t.name}
            description={t.description}
            bestFor={t.bestFor}
            locked={!isTemplateUnlocked(t.id, plan.templateAccess)}
          />
        ))}
      </div>
    </div>
  );
}
