import { prisma } from "@/lib/prisma";

export const XP_ACTIONS = {
  UPLOAD_RESUME: { action: "UPLOAD_RESUME", amount: 20 },
  NEW_VERSION: { action: "NEW_VERSION", amount: 10 },
  WRITE_REVIEW: { action: "WRITE_REVIEW", amount: 25 },
  WRITE_COMMENT: { action: "WRITE_COMMENT", amount: 8 },
  REVIEW_MARKED_HELPFUL: { action: "REVIEW_MARKED_HELPFUL", amount: 50 },
  SUGGESTION_ACCEPTED: { action: "SUGGESTION_ACCEPTED", amount: 10 },
  DAILY_LOGIN: { action: "DAILY_LOGIN", amount: 5 },
  APPLICATION_LOGGED: { action: "APPLICATION_LOGGED", amount: 5 },
  APPLICATION_OFFER: { action: "APPLICATION_OFFER", amount: 100 },
} as const;

export type XPAction = keyof typeof XP_ACTIONS;

export const LEVELS = [
  { name: "Resume Rookie", minXP: 0 },
  { name: "Reviewer", minXP: 150 },
  { name: "Resume Mentor", minXP: 750 },
  { name: "Career Coach", minXP: 2000 },
] as const;

/** One entry in the `LEVELS` ladder, widened from the `as const` literal type
 *  so a single variable can hold any of the four. */
type Level = (typeof LEVELS)[number];

export function levelForXP(xp: number) {
  let current: Level = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXP) current = lvl;
  }
  const idx = LEVELS.indexOf(current as (typeof LEVELS)[0]);
  const next = LEVELS[idx + 1];
  return {
    name: current.name,
    next: next ? next.name : null,
    xpToNext: next ? next.minXP - xp : null,
    progress: next
      ? Math.round(((xp - current.minXP) / (next.minXP - current.minXP)) * 100)
      : 100,
  };
}

/** Awards XP to a user, logs it, and grants any newly-earned badges. */
export async function awardXP(userId: string, action: XPAction) {
  const { amount, action: actionName } = XP_ACTIONS[action];

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      xp: { increment: amount },
      xpLogs: { create: { action: actionName, amount } },
    },
  });

  const eligibleBadges = await prisma.badge.findMany({
    where: { minXP: { lte: user.xp } },
  });

  for (const badge of eligibleBadges) {
    await prisma.userBadge.upsert({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
      update: {},
      create: { userId, badgeId: badge.id },
    });
  }

  return user;
}
