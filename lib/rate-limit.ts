import { prisma } from "@/lib/prisma";

/**
 * Postgres-backed rate limiter, keyed by whatever string the caller passes
 * (typically action:userId:ip or action:ip). Deliberately not in-memory
 * and deliberately not Redis — it works correctly across multiple server
 * instances because they all read/write the same database you already
 * have, without adding a separate service to provision, pay for, and keep
 * available.
 *
 * The whole thing is one atomic SQL statement (INSERT ... ON CONFLICT),
 * which matters more than it might look: a naive "read the count, check
 * it, write count+1" approach has a race condition where two concurrent
 * requests from the same key can both read the same count and both get
 * approved, letting more through than the limit allows. A single atomic
 * upsert doesn't have that gap.
 */

const CLEANUP_PROBABILITY = 0.01; // ~1 in 100 calls opportunistically sweeps expired rows

export async function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): Promise<{ ok: boolean; retryAfterSeconds: number }> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  let rows: { count: number; resetAt: Date }[];
  try {
    rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
      INSERT INTO "RateLimitEntry" AS r ("key", "count", "resetAt")
      VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN r."resetAt" < ${now} THEN 1 ELSE r."count" + 1 END,
        "resetAt" = CASE WHEN r."resetAt" < ${now} THEN ${resetAt} ELSE r."resetAt" END
      RETURNING "count", "resetAt"
    `;
  } catch (err) {
    // A rate limiter that's down shouldn't take down the endpoint it's
    // protecting — fail open (allow the request) and log it, rather than
    // turning a transient DB hiccup into an outage for something that's
    // meant to be a secondary safety net, not the primary defense.
    console.error("Rate limit check failed, failing open:", err);
    return { ok: true, retryAfterSeconds: 0 };
  }

  // No cron infra in this app, so cleanup happens opportunistically on a
  // small fraction of calls instead — cheap, and the table only ever
  // holds one row per active rate-limit key, so unbounded growth is slow
  // even without this.
  if (Math.random() < CLEANUP_PROBABILITY) {
    prisma.rateLimitEntry
      .deleteMany({ where: { resetAt: { lt: new Date(now.getTime() - windowMs) } } })
      .catch((err) => console.error("Rate limit cleanup failed:", err));
  }

  const row = rows[0];
  if (!row) return { ok: true, retryAfterSeconds: 0 };

  if (row.count > limit) {
    const retryAfterSeconds = Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000);
    return { ok: false, retryAfterSeconds: Math.max(0, retryAfterSeconds) };
  }

  return { ok: true, retryAfterSeconds: 0 };
}

/** Best-effort client IP extraction behind common proxies/hosts. */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}
