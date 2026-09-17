# PeerReview

**"GitHub Pull Requests for Resumes."** Upload a resume, get instant AI
feedback, check it against real job descriptions, track your applications,
and let the community leave inline comments and ratings — version by
version — until it's ready to ship.

Built with Next.js 15 (App Router, Server Actions), TypeScript, Tailwind CSS,
Prisma + Postgres, and a homegrown JWT session system.

---

## ✅ Features

### Core resume review loop
| Feature | Where |
|---|---|
| Email/password auth (register, login, logout, protected routes, rate-limited) | `app/register`, `app/login`, `middleware.ts` |
| Resume upload — **PDF & DOCX with automatic text extraction** | `app/resumes/new`, `lib/parse-resume.ts` |
| Real document viewer — inline PDF preview, formatted DOCX render, or plain-text fallback | `app/resumes/[id]/page.tsx` |
| Instant heuristic **AI review** (ATS, grammar, projects, experience, skills, design, achievements, completeness) | `lib/ai-review.ts` |
| **AI rewrite** of a single bullet point | `components/AIRewriteWidget.tsx` |
| Community reviews across **7 star-rating categories** + written summary | `components/ReviewForm.tsx` |
| **Inline comments** ("GitHub PR"-style) tied to a quoted line | `components/CommentForm.tsx` |
| **Version control**: every edit is a new version, uploadable as a fresh file or edited text | `app/resumes/[id]/actions.ts` |
| **Version diff / compare** view (word-level, GitHub-style +/-) | `app/resumes/[id]/compare` |
| **XP & reputation system**, levels, auto-awarded badges | `lib/gamification.ts` |
| Reviewer profiles, leaderboard, public showcase | `app/profile`, `app/leaderboard`, `app/showcase` |
| Dashboard (resumes, XP, badges, stats, job search summary) | `app/dashboard` |

### Job-search features (new)
| Feature | Where |
|---|---|
| **Job Match Score** — paste a job description, get a keyword-match % against any of your resumes, plus exactly which terms are missing | `lib/job-match.ts`, `app/api/job-match` |
| **Application Tracker** — Kanban board (Saved → Applied → Interviewing → Offer/Rejected), match score attached to every entry, notes per application | `app/applications`, `components/ApplicationCard.tsx` |
| **Interview Prep** — generates likely interview questions from what's actually on your resume (detected tech stack, quantified results, leadership language) | `lib/interview-questions.ts`, `components/InterviewPrepWidget.tsx` |

All of the above run on **local heuristics — zero external API keys required**.
Swap `analyzeResume()`, `computeJobMatch()`, or `generateInterviewQuestions()`
for a real LLM call later if you want sharper results; every caller only
depends on the existing return shape.

## 🔒 Security

- Passwords hashed with bcrypt (cost factor 12), sessions are signed JWTs in
  `httpOnly`, `SameSite=Lax` cookies
- Rate limiting on `/api/login` (10/5min) and `/api/register` (5/15min) per IP
- Every mutation re-checks ownership/visibility server-side — reviews and
  comments verify the resume version actually belongs to the resume ID
  passed in, ratings are clamped 1–5 server-side regardless of what the
  client sends, and you can't review your own resume even by calling the
  action directly
- File uploads are capped at 8MB and restricted to PDF/DOCX by MIME type —
  enforced server-side in the action, not just the UI
- All text inputs have server-side length caps (title, job descriptions,
  comments, review summaries, notes) to prevent storage abuse
- DOCX-to-HTML rendering is sanitized (`sanitize-html`, tag allowlist)
  before being shown to other users — never trust uploaded content as safe
  HTML
- Security headers set on every response (`X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- Next.js Server Actions have built-in Origin-header CSRF protection
- Middleware blocks unauthenticated access to `/dashboard`, `/resumes/new`,
  and `/applications` before the page even renders

**Known limitation:** the rate limiter is in-memory, so it resets on
restart and doesn't share state across multiple server instances. Fine for
a single-instance deployment; swap for Redis/Upstash if you scale
horizontally (`lib/rate-limit.ts` documents the exact swap point).

## 🎨 Design

Dark, high-contrast theme: near-black surfaces, a violet→cyan accent
gradient, Space Grotesk for display type paired with Inter body text and
JetBrains Mono for tags/scores/commit-style labels — built to read as a
developer tool rather than a document editor. The "git for resumes" concept
carries through visually: real diff-style green/red additions and
deletions appear in the hero, the version compare view, and inline
comments, since that's the actual product mechanic, not just decoration.

One deliberate exception: the DOCX document viewer renders on a white
"paper" card even though the rest of the UI is dark — a resume is a real
document, and showing it on white reads as authentic rather than forcing it
into a dark canvas that doesn't match how anyone actually reads a resume.

## 🛠 Setup

Requires Node.js 18.18+ (20+ recommended) and a Postgres database
(a free one from [Prisma Postgres](https://console.prisma.io), Neon, or
Supabase all work).

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, DIRECT_URL, SESSION_SECRET
npm run db:push               # creates all tables
npm run db:seed               # seeds badge definitions
npm run dev
```

Open http://localhost:3000, create an account, and upload a resume.

### Useful commands

```bash
npm run db:studio   # visual database browser
npm run build        # production build
npm run start        # run the production build
```

## 📈 Scaling

Notes on what's already handled for running this with real traffic (hundreds
of concurrent users), and what to know before going further:

- **Connection pooling** — serverless/edge deployments can exhaust a
  Postgres instance's connection limit fast, since every function
  invocation can open its own connection. If you're using Prisma Postgres
  (as set up earlier in this project), the `pooled.db.prisma.io` connection
  string already routes through a pooler — keep using that for
  `DATABASE_URL` in production. If you're on a different Postgres provider
  without a built-in pooler, put PgBouncer (or your provider's pooler) in
  front of it and add `?pgbouncer=true&connection_limit=1` to the pooled
  URL; keep a separate unpooled `DIRECT_URL` for migrations (`prisma
  db push`), which is what the two-URL setup in `schema.prisma` is for.
- **Indexes** — every foreign key and filter column used in a `WHERE` or
  `ORDER BY` across the app has an explicit `@@index` in `schema.prisma`
  (resume ownership, review/comment lookups by version, XP logs, job
  application status, etc.) rather than relying on default behavior.
- **No unbounded queries** — the showcase page used to load every public
  resume into memory and sort in JavaScript; it now sorts and paginates as
  a single indexed database query (see `Resume.latestScore`, a denormalized
  field kept in sync whenever a version is scored). The resume detail page
  used to load every historical version's full reviews/comments just to
  display the latest one; it now fetches only what's shown, with separate
  lightweight aggregate/count queries so star-rating averages stay accurate
  even when the displayed list is capped. Profile pages had the same gap —
  `reviews` was capped at 10 but the `resumes` list right next to it
  wasn't, so a prolific user's profile would load unbounded — now capped
  at 12 with an accurate total count shown separately.
- **Time-based revalidation** — `/showcase` and `/leaderboard` cache their
  rendered output for 60 seconds (`export const revalidate = 60`) instead
  of hitting the database on every request. Both are read-heavy, and a
  60-second-stale ranking is an easy trade for the load reduction.
- **Rate limiting, backed by Postgres, not in-memory** — every endpoint
  that does real work is rate-limited: PDF/DOCX text extraction
  (`/api/parse-resume`), PDF rendering (the template builder's save
  action), job-description keyword matching, AI rewrite, interview-question
  generation, and both billing endpoints. `/api/parse-resume` specifically
  had **no auth check at all** before this pass — anyone could POST
  arbitrary files to the most expensive endpoint in the app regardless of
  login state. Fixed. The limiter itself (`lib/rate-limit.ts`) originally
  used an in-memory `Map`, which works but doesn't share state across
  multiple server instances — the real problem at "1000s of concurrent
  users," since that traffic level usually means multiple instances behind
  a load balancer. Rather than adding Redis as a new service to run and
  pay for, it's backed by a plain Postgres table instead (`RateLimitEntry`)
  using a single atomic `INSERT ... ON CONFLICT` per check, so every
  instance reads and writes the same counters through the database you
  already have. This was validated against a real, temporarily-provisioned
  Postgres 16 instance, not just reasoned about: 100 genuinely concurrent
  requests fired at the same rate-limit key came back with 100 consecutive,
  unique counts and zero duplicates — proof the atomic upsert actually
  serializes concurrent access correctly, which a naive "read the count,
  then write count+1" approach would not (two simultaneous requests could
  both read the same count and both get approved, letting more through
  than the configured limit).
- **Health check** — `GET /api/health` runs a trivial query to confirm the
  database connection is actually alive (not just that the process is up),
  for load balancer / uptime-monitor checks.
- **Loading and error boundaries** — every data-heavy route has a
  route-specific loading skeleton (`loading.tsx`) instead of a blank screen
  during data fetches, plus error boundaries (`error.tsx` and
  `global-error.tsx`) so a transient database hiccup shows a real "try
  again" screen instead of crashing the whole app.
- **PDF rendering under load** — generating a resume PDF is genuinely
  CPU-bound work, briefly blocking the Node.js event loop per request.
  On a serverless deployment this is naturally isolated (each request gets
  its own function instance), which is the realistic path to handling
  many concurrent template-builder saves. If you ever self-host on a
  single long-running Node process instead, a burst of simultaneous PDF
  generations would compete for the same event loop — a job queue (e.g.
  BullMQ) would be the right fix at that point, not something worth
  building preemptively into a project this size.

## 🎯 Job description tailoring

A dedicated flow, separate from the Application Tracker's match score,
focused on giving actual next steps rather than a bare keyword list.
Paste or upload (PDF/DOCX/TXT) a job description against any of your own
resumes at `/resumes/[id]/tailor`, and it returns:

- A match score, computed the same way as the tracker's score
  (`lib/job-match.ts#computeJobMatch`)
- Missing terms split into two categories: single words (`skillsToConsider`
  — usually tools/technologies, framed as things to add to a Skills line)
  and two-word phrases (`phrasesToWeaveIn` — usually a responsibility
  pulled from the JD, framed as something to work into a bullet instead)
  — see `generateTailoringSuggestions()` for the reasoning, which is
  deliberately simple and inspectable rather than a hardcoded "real tech
  terms" dictionary that would go stale immediately
- A couple of honest, score-calibrated notes — including an explicit nudge
  not to add keywords that aren't true, since that does more harm than
  leaving a gap

**A real bug worth knowing about if you touch this code**: the keyword
extraction originally generated bigrams (two-word phrases) by sliding a
window across the *entire* cleaned text, which meant phrases could span
across unrelated sentences ("...code review is required. You should be
comfortable..." produced the nonsense pair "review comfortable"), and
separately, removing stopwords *before* pairing adjacent words caused
words that were never actually next to each other in the source text to
get treated as if they were. Both are fixed now — clauses are split on
real sentence/clause boundaries first (while being careful not to break
compound terms like "Node.js" by treating its period as a sentence-ender),
and bigrams are only formed from words that were genuinely adjacent
before any filtering happened. If you extend this function, both of those
are easy mistakes to reintroduce.

## 💳 Billing (Razorpay)

Two tiers, not three — Free (2 resumes, 2 templates) and Lifetime (₹99,
one-time, unlimited resumes, all templates, never expires). See
`lib/plans.ts` for the single source of truth on what each tier includes.

**How it works:** paying grants permanent access rather than a renewing
subscription — no recurring charge, nothing to cancel later. A user's
`planTier` is `FREE` or `LIFETIME`; `planExpiresAt` stays `null` for both,
which is a deliberate wrinkle worth knowing about — a null expiry means
"free" for a free user and "no expiry" for a lifetime one. What actually
decides it is `planTier` itself, not the null (`lib/plans.ts#getEffectivePlanTier`
has the exact logic, and it's covered by a test that checks both cases
don't get confused with each other).

**Setup:** create a free Razorpay account, grab test-mode keys from
Settings → API Keys, and set `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` in
`.env`. Test mode uses [Razorpay's test card numbers](https://razorpay.com/docs/payments/payments/test-card-details/),
so no real money moves until you switch to live keys.

**Security:** the entire trust boundary is `lib/razorpay.ts#verifyRazorpaySignature`.
Razorpay signs `order_id|payment_id` with your key secret, and the server
recomputes that signature and compares it with a constant-time check before
ever marking a `Subscription` as paid or upgrading a user's plan. The
client-side "payment succeeded" callback is never trusted on its own.

## ✉️ Email verification

Plain SMTP-based email verification — no Firebase or third-party auth
provider. On signup, a 24-hour token is emailed via `lib/mailer.ts`
(generic Nodemailer/SMTP, works with free Gmail app-passwords or Brevo's
free tier — see `.env.example`). Unverified users can still log in and
upload their own resumes, but can't write reviews or comments on other
people's resumes until verified — that's the surface where fake accounts
do the most damage to community trust, so that's what's actually gated
(see `lib/email-verification.ts` and the checks in
`app/resumes/[id]/actions.ts`).

A persistent banner (`components/VerifyEmailBanner.tsx`) prompts
unverified users to resend the email, rate-limited per-user to prevent
spamming an inbox. Tokens are single-use and get invalidated the moment a
new one is requested, so an old email link can't be replayed after a resend.

## 📄 Resume template builder

Five real, distinct templates you fill in through a form, with a live PDF
preview that updates as you type — same idea as Overleaf, but the
"compile" step is instant PDF generation instead of LaTeX. Live at
`/templates`.

**Templates:** Minimal, Compact (ATS-safe, no graphics), Classic (a
structural replica of Jake Gutierrez's resume template — see below),
Modern (two-column sidebar), Technical (monospace-accented, for
engineering roles). See `lib/resume-builder/templates/` — each is a
`@react-pdf/renderer` component rendering from one shared `ResumeData`
shape (`lib/resume-builder/types.ts`).

**On the Classic template specifically:** this isn't a generic "serif
resume" — it's modeled directly on the LaTeX template most widely used by
software engineers on Overleaf/GitHub (the one usually called "Jake's
Resume"). Same structural DNA: centered header with a pipe-separated
contact line, section headings with a rule directly underneath, two-row
justified entries for education/experience (bold company+dates, italic
role+location), and a distinct single-row heading style for projects
(name + tech stack on the left, date on the right). It was validated
against the actual LaTeX source and a real filled-in resume, not just
eyeballed — see the comment at the top of `classic.tsx` for the reasoning
on where it necessarily diverges (no true small-caps or icon glyphs in
standard PDF fonts, an optional Summary section that the original doesn't
have).

**How the live preview works:** the browser-side preview
(`components/resume-builder/LivePreview.tsx`, using React-PDF's
`PDFViewer`) renders the *exact same* template component that generates
the final downloaded PDF server-side (`lib/resume-builder/render-pdf.ts`).
One source of truth — there's no separate HTML mockup that could visually
drift from the real output. Preview updates are debounced 500ms after you
stop typing rather than regenerating on every keystroke.

**Integration with the rest of the app:** a template-built resume becomes
a normal `Resume`/`ResumeVersion` — the generated PDF is stored as
`fileData` exactly like an uploaded file, so it automatically gets the
inline PDF viewer, AI scoring, community reviews, and version history that
already exist. The structured form data is kept separately
(`ResumeVersion.builderData`) so you can reopen and keep editing it later,
rather than only having the flattened PDF/text.

**Template access is plan-gated**: Free unlocks the first 2 templates
(Minimal, Compact), Basic/Pro unlock more (`lib/plans.ts`'s
`templateAccess` + `lib/resume-builder/templates/index.ts`'s
`isTemplateUnlocked` — the array order in the registry *is* the unlock
order). Both the gallery page and the save action check this server-side.

**Verified, not just written:** all 5 templates were actually rendered to
PDF and cross-checked with an independent renderer (Poppler) during
development — this caught and fixed two real bugs (a name/title text
overlap, and an arrow character that isn't in standard PDF font encoding
and rendered as a stray glyph). Worth knowing if you add a 6th template:
non-ASCII characters need to be checked against WinAnsiEncoding, and large
font sizes need explicit `lineHeight` — don't assume a new template is
correct just because it doesn't throw an error at render time.

## 📱 UX polish pass

- **Mobile navigation** — a proper hamburger menu (`components/MobileNav.tsx`)
  shows every page, not just what fit in the desktop nav bar. Closes
  automatically on navigation and locks background scroll while open.
- **Back navigation** — `components/BackButton.tsx` uses browser history
  (`router.back()`) rather than a hardcoded parent route, since pages like
  the resume detail view or a public profile can legitimately be reached
  from several different places (dashboard, showcase, leaderboard, a
  review author's name). Falls back to a sensible default if there's no
  history to go back to (e.g. someone opened the page from a shared link).
- **Logout confirmation** — was a single click with no way back;
  `components/LogoutButton.tsx` now shows a confirm dialog first.
- **Dashboard stats are clickable** — resumes/reviews-given/reviews-received/badges
  now link to where that data actually lives (your resumes list, your
  public profile, or an anchor-scrolled section) instead of being static
  numbers with nothing behind them.
- **Toned down the terminal/commit-tag styling** — the `$ git ...`-style
  micro-copy that appeared at the top of most pages is gone. It read as
  more "developer in-joke" than professional, and the git/diff visual
  language is still expressed plenty elsewhere (the hero, version compare,
  inline comments) without needing a fake shell prompt on every page.
- **Landing page rebuilt** around a standard SaaS structure — hero,
  "how it works" in three steps, feature grid, a gamification highlight,
  final CTA. Dropped the "v1 → v5 average version count" style stat strip;
  it wasn't a real, measured number, just a stand-in, and inventing usage
  stats for a product with no real users yet would be actively dishonest
  rather than just informal.
- **Database storage** — binary PDF/DOCX file bytes were being kept on
  *every* version of a resume, when only the latest version's file is ever
  actually served (for the inline viewer and download link) or, for
  template-built resumes, read back in (the builder only ever reopens the
  newest version's data). Both `addVersion` and the template builder's save
  action now clear the file bytes (and structured builder data) from every
  version except the one just created, so storage stays roughly
  "one file per resume" instead of growing with every edit.
- **Footer social links** — LinkedIn/GitHub/Instagram icons added as plain
  inline SVG (no icon font dependency). The URLs in `components/Footer.tsx`
  are placeholders (`SOCIAL_LINKS` at the top of the file) — swap in your
  real profile/org links before deploying.

## 🗂 Project structure

```
app/
  page.tsx                    landing page
  login/, register/           auth pages
  dashboard/                  your resumes, XP, badges, job search summary
  applications/                job application tracker (Kanban)
  resumes/new/                 upload + AI review
  resumes/[id]/                 resume detail: viewer, scores, reviews, comments
  resumes/[id]/compare/         version diff viewer
  showcase/                    top-rated public resumes
  leaderboard/                  top reviewers by XP
  profile/[username]/           public reviewer profile
  api/                          all API routes (auth, ai-rewrite, job-match, interview-questions, file serving)
lib/
  ai-review.ts                 heuristic AI scorer + bullet rewriter
  job-match.ts                  job description keyword-match engine
  interview-questions.ts        interview question generator
  parse-resume.ts               PDF/DOCX text extraction + safe HTML render
  gamification.ts               XP, levels, badge awarding
  diff.ts                       word-level version diff
  rate-limit.ts                 in-memory rate limiter
  session.ts                    JWT session helpers
  prisma.ts                     Prisma client singleton
components/                    shared UI (star ratings, XP bar, forms, cards…)
prisma/schema.prisma            full data model
```

## 🧭 Roadmap (not implemented)

Kept out to stay a real, working codebase rather than dozens of stubbed
pages — each is a reasonable follow-up:

- Resume Battles / Weekly Resume Roast (voting mini-games)
- Company-specific review presets (Amazon/Google/etc.)
- Recruiter-verified reviewer badges, university leaderboards
- Portfolio, GitHub, and LinkedIn scoring (only resumes are scored today)
- Payments / premium tier
- Legacy binary `.doc` files aren't supported (ask users to save as `.docx`
  or `.pdf`); scanned/image-only PDFs won't extract text (no OCR)
- Drag-and-drop for the application tracker (currently a status dropdown)
