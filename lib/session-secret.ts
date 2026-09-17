/**
 * The session secret is derived here ONCE and imported by both:
 *   - lib/session.ts (runs in the Node.js runtime — pages, actions, routes)
 *   - middleware.ts (runs in the Edge runtime)
 *
 * Previously each file computed its own copy of this constant. That's a
 * real correctness risk: if an environment only propagates SESSION_SECRET
 * to one runtime and not the other (a common deployment gotcha — some
 * hosts require a redeploy after adding env vars before Edge Middleware
 * picks them up), the two runtimes would silently sign/verify with
 * different secrets. Every JWT signed by the Node runtime would then fail
 * verification in Edge middleware, bouncing a genuinely logged-in user back
 * to /login. Importing from one place doesn't fix a missing env var on the
 * host, but it does guarantee both runtimes agree on what "the secret" is
 * the moment the variable IS available, and it's the correct architecture
 * regardless.
 *
 * If SESSION_SECRET is missing, we intentionally still fall back to a
 * fixed dev string rather than crashing — this keeps local `npm run dev`
 * working out of the box. In any real deployment, set SESSION_SECRET as an
 * env var available to ALL runtimes (Edge + Node/serverless), then
 * redeploy — many platforms cache the Edge bundle and won't pick up a
 * newly-added variable until the next deploy.
 */
export const SESSION_SECRET_BYTES = new TextEncoder().encode(
  process.env.SESSION_SECRET || "dev-only-insecure-secret-change-me"
);

export const SESSION_COOKIE_NAME = "pr_session";
