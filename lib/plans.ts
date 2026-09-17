import type { PlanTier } from "@prisma/client";

export interface PlanConfig {
  tier: PlanTier;
  name: string;
  priceRupees: number; // 0 for free
  maxResumes: number | null; // null = unlimited
  templateAccess: number; // how many of the resume templates this tier unlocks
  description: string;
  features: string[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  FREE: {
    tier: "FREE",
    name: "Free",
    priceRupees: 0,
    maxResumes: 2,
    templateAccess: 2,
    description: "Enough to try the whole workflow before you commit to anything.",
    features: [
      "Upload up to 2 resumes",
      "2 resume templates",
      "AI review and job match score",
      "Community reviews and comments",
    ],
  },
  LIFETIME: {
    tier: "LIFETIME",
    name: "Lifetime",
    priceRupees: 99,
    maxResumes: null,
    templateAccess: 15,
    description: "Pay once, keep it. No renewals, no monthly charge.",
    features: [
      "Unlimited resume uploads",
      "All resume templates, including new ones we add later",
      "Everything in Free",
      "One-time payment — access never expires",
    ],
  },
};

/**
 * The user's stored `planTier` is only meaningful in combination with
 * `planExpiresAt`. There's a single paid tier (LIFETIME) and it never
 * expires, so a null `planExpiresAt` on its own doesn't tell you anything —
 * it's null for a free user AND for a lifetime user. What actually decides
 * it is `planTier`: FREE is always free, and LIFETIME with no expiry date
 * just means "no expiry date," not "expired." (If a time-limited tier ever
 * gets added back, this is the one place to teach it about expiry.)
 */
export function getEffectivePlanTier(user: { planTier: PlanTier; planExpiresAt: Date | null }): PlanTier {
  if (user.planTier === "FREE") return "FREE";
  if (user.planExpiresAt && user.planExpiresAt.getTime() < Date.now()) return "FREE";
  return user.planTier;
}

export function getPlanConfig(tier: PlanTier): PlanConfig {
  return PLANS[tier];
}

/**
 * Shared by both resume-creation paths (file upload and template builder)
 * so the "you've hit your plan limit" rule can't drift between them.
 */
export async function checkResumeLimit(
  prisma: { resume: { count: (args: { where: { ownerId: string } }) => Promise<number> } },
  user: { id: string; planTier: PlanTier; planExpiresAt: Date | null }
): Promise<{ ok: true } | { ok: false; error: string }> {
  const tier = getEffectivePlanTier(user);
  const plan = getPlanConfig(tier);
  if (plan.maxResumes === null) return { ok: true };

  const existingCount = await prisma.resume.count({ where: { ownerId: user.id } });
  if (existingCount >= plan.maxResumes) {
    return {
      ok: false,
      error: `You've hit the ${plan.name} plan's limit of ${plan.maxResumes} resumes. Upgrade on the Pricing page to create more.`,
    };
  }
  return { ok: true };
}
