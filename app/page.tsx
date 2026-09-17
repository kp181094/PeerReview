import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="relative overflow-hidden">
      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative">
        <div className="absolute inset-x-0 top-0 h-[720px] hero-wash pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[720px] grid-veil pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 sm:pt-28 pb-24 sm:pb-32">
          <div className="grid lg:grid-cols-12 gap-16 lg:gap-10 items-center">
            {/* Copy column */}
            <div className="lg:col-span-6">
              <p className="overline">Resume review · AI + real people</p>

              <h1 className="font-serif text-[2.6rem] leading-[1.06] sm:text-[3.4rem] sm:leading-[1.04] tracking-tight mt-5">
                Nobody tells you why
                <br className="hidden sm:block" /> you got rejected.
              </h1>

              <p className="text-inkmuted mt-6 text-[1.0625rem] leading-relaxed max-w-lg">
                So we built the thing that does. Upload your resume and get an instant score on the
                eight things an ATS actually checks — then line-by-line notes from people who have
                sat on both sides of the table. Fix it, push a new version, watch the score move.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  href="/register"
                  className="bg-text text-bg px-6 py-3.5 rounded-xl font-medium text-[0.9375rem] hover:bg-white transition-colors duration-200"
                >
                  Upload your resume — free
                </Link>
                <Link
                  href="/showcase"
                  className="group text-sm font-medium text-inkmuted hover:text-ink transition-colors duration-200"
                >
                  See resumes being reviewed
                  <span className="inline-block ml-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </Link>
              </div>

              <p className="text-[0.8125rem] text-textMuted mt-8">
                No card required &nbsp;·&nbsp; PDF &amp; DOCX &nbsp;·&nbsp; Your score lands the
                second you upload
              </p>
            </div>

            {/* Product preview column */}
            <div className="lg:col-span-6 relative">
              <ReviewPanel />
            </div>
          </div>
        </div>
      </section>

      {/* ── Proof strip ─────────────────────────────────────────────────── */}
      <section className="relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="seam" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-6 py-12">
            <Stat value="8" label="Automated checks on every upload" />
            <Stat value="7" label="Categories in a human review" />
            <Stat value="∞" label="Versions kept, every diff saved" />
            <Stat value="60s" label="From PDF to your first score" />
          </div>
          <div className="seam" />
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────── */}
      <section className="relative max-w-6xl mx-auto px-6 py-24 sm:py-28">
        <div className="max-w-2xl">
          <p className="overline">How it works</p>
          <h2 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight mt-4">
            Three rounds, and it stops sounding like everyone else&rsquo;s.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-10 md:gap-8 mt-14">
          <Step
            n="01"
            title="Bring it or build it"
            body="Drop in a PDF or DOCX and the text comes out clean, or start from a template and write it here. Either way it is ready to review before you finish reading this."
          />
          <Step
            n="02"
            title="Get both kinds of feedback"
            body="The automated pass catches what a filter would reject — missing keywords, weak verbs, no numbers. Then real reviewers argue with your wording, line by line."
          />
          <Step
            n="03"
            title="Push a better version"
            body="Rewrite, upload again, compare the two side by side like a diff. Nothing is overwritten, so you can always see which change actually moved the score."
          />
        </div>
      </section>

      {/* ── Feature grid ────────────────────────────────────────────────── */}
      <section id="features" className="relative scroll-mt-24">
        <div className="bg-surface/40">
          <div className="max-w-6xl mx-auto px-6 py-24 sm:py-28">
            <div className="max-w-2xl">
              <p className="overline">The whole search</p>
              <h2 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight mt-4">
                A resume checker is the easy part.
              </h2>
              <p className="text-inkmuted mt-5 text-[1.0625rem] leading-relaxed">
                Scoring a document takes a regex. Getting hired takes tracking where you applied,
                tailoring for each role, and not freezing in the interview. That is all in here.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 mt-16">
              <Feature
                icon={<IconBranch />}
                title="Upload & version"
                body="Real PDF and DOCX parsing, not a copy-paste box. Every edit becomes a version, and any two of them can be compared as a diff."
              />
              <Feature
                icon={<IconBolt />}
                title="Instant scoring"
                body="ATS readiness, grammar, structure and completeness, scored the moment the file lands. No queue, no API key, no waiting on a human."
              />
              <Feature
                icon={<IconComment />}
                title="Line-level review"
                body="Reviewers comment on the exact bullet that is not working and rate you across seven categories — not one vague number."
              />
              <Feature
                icon={<IconTarget />}
                title="Job match score"
                body="Paste a job description and see your keyword overlap as a percentage, plus the specific terms the posting wants and your resume never says."
              />
              <Feature
                icon={<IconColumns />}
                title="Application tracker"
                body="Saved, applied, interviewing, offer. A board for the whole search, with the match score for each role attached to the row."
              />
              <Feature
                icon={<IconMic />}
                title="Interview prep"
                body="Questions generated from what is actually on your resume — your stack, your projects, your numbers — so you rehearse the ones you will be asked."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Scorecard band ──────────────────────────────────────────────── */}
      <section className="relative max-w-6xl mx-auto px-6 py-24 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="overline">The scorecard</p>
            <h2 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight mt-4">
              Seven things, rated separately.
            </h2>
            <p className="text-inkmuted mt-5 leading-relaxed">
              &ldquo;Looks good&rdquo; is not feedback. Every human review breaks down into the same
              seven categories, so you can see that your experience section is carrying the whole
              resume and your achievements are not pulling their weight.
            </p>
            <Link
              href="/showcase"
              className="group inline-block mt-7 text-sm font-medium text-signal hover:text-signal-strong transition-colors duration-200"
            >
              Read reviews people have already left
              <span className="inline-block ml-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </Link>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-x-10">
            <Criterion n="01" name="ATS" body="Whether a filter can read it at all." />
            <Criterion n="02" name="Experience" body="Ownership and scope, not job duties." />
            <Criterion n="03" name="Projects" body="Whether they show you can actually build." />
            <Criterion n="04" name="Skills" body="Real depth versus a keyword dump." />
            <Criterion n="05" name="Achievements" body="Outcomes with numbers attached." />
            <Criterion n="06" name="Grammar" body="Tense, tone, and the small slips." />
            <Criterion n="07" name="Design" body="Whether six seconds is enough to scan it." last />
          </div>
        </div>
      </section>

      {/* ── Community / XP ──────────────────────────────────────────────── */}
      <section className="relative">
        <div className="bg-surface/40">
          <div className="max-w-6xl mx-auto px-6 py-24 sm:py-28 grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
            <div>
              <p className="overline">Reviewers</p>
              <h2 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight mt-4">
                Good feedback is worth something.
              </h2>
              <p className="text-inkmuted mt-5 leading-relaxed">
                Reviews, comments and helpful votes all earn XP, and you climb from Resume Rookie to
                Career Coach as you go. It is not a vanity number — the people near the top of the
                leaderboard are the ones whose notes other people actually marked useful.
              </p>
              <Link
                href="/leaderboard"
                className="group inline-block mt-7 text-sm font-medium text-signal hover:text-signal-strong transition-colors duration-200"
              >
                See who is worth asking
                <span className="inline-block ml-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </Link>
            </div>

            <div className="panel shadow-lifted p-7">
              <div className="flex items-baseline justify-between">
                <span className="font-display font-semibold text-[0.9375rem]">Resume Mentor</span>
                <span className="font-mono text-xs text-textMuted">820 XP</span>
              </div>
              <div className="h-1.5 w-full bg-surface3 rounded-full overflow-hidden mt-4">
                <div className="h-full bg-signal rounded-full" style={{ width: "82%" }} />
              </div>
              <p className="font-mono text-[0.6875rem] text-textMuted mt-2.5">
                180 XP to Career Coach
              </p>

              <div className="seam my-6" />

              <div className="space-y-3.5">
                <XPRow action="Review marked helpful" amount="+50" />
                <XPRow action="Wrote a full review" amount="+25" />
                <XPRow action="Suggestion accepted" amount="+10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ─────────────────────────────────────────────────── */}
      <section className="relative max-w-3xl mx-auto px-6 py-28 sm:py-32 text-center">
        <h2 className="font-serif text-[2.25rem] sm:text-[3rem] leading-[1.06] tracking-tight">
          Send the version that gets read.
        </h2>
        <p className="text-inkmuted mt-5 text-[1.0625rem] leading-relaxed max-w-md mx-auto">
          Upload it, find out what is wrong with it in a minute, and fix it before the next
          application goes out.
        </p>
        <Link
          href="/register"
          className="inline-block mt-9 bg-text text-bg px-7 py-3.5 rounded-xl font-medium text-[0.9375rem] hover:bg-white transition-colors duration-200"
        >
          Get started — it&rsquo;s free
        </Link>
        <p className="text-[0.8125rem] text-textMuted mt-5">
          The free tier needs no card. Reviewing someone else&rsquo;s resume is always free.
        </p>
      </section>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   Hero product preview.

   This replaces the old "Experience section, reviewed" card. That card showed
   a two-line fragment; this shows the artefact the product actually produces —
   a scored, versioned resume with a review attached — which is both a stronger
   sales argument and a real preview of the UI a user lands in.
   ────────────────────────────────────────────────────────────────────────── */

const CATEGORY_SCORES: [string, number][] = [
  ["ATS", 92],
  ["Experience", 88],
  ["Projects", 85],
  ["Skills", 90],
  ["Achievements", 79],
  ["Grammar", 96],
  ["Design", 81],
];

function ReviewPanel() {
  return (
    <div className="relative">
      <div className="panel shadow-float overflow-hidden">
        {/* Panel header */}
        <div className="flex items-center justify-between px-6 py-4 bg-surface2/60">
          <span className="font-mono text-[0.8125rem] text-inkmuted truncate">
            backend-engineer-resume.pdf
          </span>
          <span className="font-mono text-[0.6875rem] px-2 py-0.5 rounded-md bg-surface3 text-textMuted shrink-0 ml-3">
            v3
          </span>
        </div>

        {/* Headline score */}
        <div className="px-6 pt-7 pb-6 flex items-center gap-6">
          <ScoreRing score={87} />
          <div className="min-w-0">
            <p className="overline">Overall score</p>
            <p className="text-signal font-medium text-[0.9375rem] mt-2">
              <span aria-hidden="true">&#9650;</span> 14 points since v1
            </p>
            <p className="text-[0.8125rem] text-textMuted mt-1.5">
              3 reviewers &middot; 11 inline notes
            </p>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="px-6 pb-6 space-y-3">
          {CATEGORY_SCORES.map(([name, score]) => (
            <div key={name} className="flex items-center gap-4">
              <span className="font-mono text-[0.6875rem] text-textMuted w-[5.5rem] shrink-0">
                {name}
              </span>
              <div className="h-1 flex-1 bg-surface3 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-textMuted" style={{ width: `${score}%` }} />
              </div>
              <span className="font-mono text-[0.6875rem] text-textMuted w-6 text-right shrink-0">
                {score}
              </span>
            </div>
          ))}
        </div>

        {/* The change a reviewer asked for, and got */}
        <div className="px-6 pb-6">
          <div className="seam mb-5" />
          <p className="overline">Accepted suggestion</p>
          <div className="mt-3 font-mono text-[0.8125rem] leading-6 space-y-1">
            <p className="diff-del px-2 -mx-2 rounded-sm">
              &minus; Worked on the checkout page for the site.
            </p>
            <p className="diff-add px-2 -mx-2 rounded-sm">
              + Rebuilt checkout in Next.js, cutting load time 42% for 12k daily users.
            </p>
          </div>
        </div>
      </div>

      {/* Floating reviewer note. Overlaps the panel so the composition reads as
          layered product UI rather than one flat rectangle. */}
      <div className="panel shadow-float bg-surface2 p-4 max-w-[19rem] mt-4 lg:mt-0 lg:absolute lg:-bottom-9 lg:-left-8">
        <div className="flex items-center gap-2.5">
          <span
            className="w-7 h-7 rounded-full bg-signal-soft text-signal font-mono text-[0.6875rem] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            PR
          </span>
          <span className="font-mono text-[0.75rem] text-textMuted">@priya_builds</span>
          <span className="font-mono text-[0.6875rem] text-textMuted ml-auto">Resume Mentor</span>
        </div>
        <p className="text-[0.8125rem] text-inkmuted leading-relaxed mt-3">
          &ldquo;Name the framework and give me the user count. That line is earning its spot
          now.&rdquo;
        </p>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 34;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="relative w-[88px] h-[88px] shrink-0">
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full -rotate-90"
        role="img"
        aria-label={`Overall score ${score} out of 100`}
      >
        <circle cx="40" cy="40" r={r} fill="none" stroke="#212127" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="#34D399"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display text-2xl font-semibold"
        aria-hidden="true"
      >
        {score}
      </span>
    </div>
  );
}

/* ── Section primitives ─────────────────────────────────────────────────── */

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-serif text-[2rem] leading-none">{value}</p>
      <p className="text-[0.8125rem] text-textMuted mt-3 leading-snug max-w-[11rem]">{label}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <p className="font-mono text-[0.6875rem] text-signal tracking-[0.15em]">{n}</p>
      <h3 className="font-display text-lg font-semibold mt-4">{title}</h3>
      <p className="text-[0.9375rem] text-inkmuted leading-relaxed mt-3">{body}</p>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="group">
      <div className="w-10 h-10 rounded-lg bg-surface2 text-textMuted flex items-center justify-center group-hover:text-signal group-hover:bg-signal-soft transition-colors duration-200">
        {icon}
      </div>
      <h3 className="font-display font-semibold mt-5">{title}</h3>
      <p className="text-[0.9375rem] text-inkmuted leading-relaxed mt-2.5">{body}</p>
    </div>
  );
}

function Criterion({
  n,
  name,
  body,
  last,
}: {
  n: string;
  name: string;
  body: string;
  last?: boolean;
}) {
  return (
    <div className={`py-5 ${last ? "" : "shadow-[0_1px_0_0_rgba(255,255,255,0.06)]"}`}>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[0.6875rem] text-textMuted">{n}</span>
        <h3 className="font-display font-semibold text-[0.9375rem]">{name}</h3>
      </div>
      <p className="text-[0.875rem] text-inkmuted mt-1.5 ml-[2.15rem] leading-relaxed">{body}</p>
    </div>
  );
}

function XPRow({ action, amount }: { action: string; amount: string }) {
  return (
    <div className="flex items-center justify-between text-[0.8125rem]">
      <span className="text-inkmuted">{action}</span>
      <span className="font-mono text-signal">{amount}</span>
    </div>
  );
}

/* ── Icons ───────────────────────────────────────────────────────────────
   Lucide geometry: one family, 24px viewBox, 1.5 stroke, round caps. No
   emoji anywhere — they are font-dependent and cannot be themed.
   ──────────────────────────────────────────────────────────────────────── */

function icon(children: React.ReactNode) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const IconBranch = () =>
  icon(
    <>
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </>
  );

const IconBolt = () => icon(<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />);

const IconComment = () =>
  icon(
    <>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="13" y2="13" />
    </>
  );

const IconTarget = () =>
  icon(
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  );

const IconColumns = () =>
  icon(
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <line x1="15" y1="3" x2="15" y2="21" />
    </>
  );

const IconMic = () =>
  icon(
    <>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M19 11v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </>
  );
