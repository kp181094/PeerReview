export const metadata = { title: "Privacy Policy — PeerReview" };

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <p className="commit-tag text-textFaint mb-2">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
      <h1 className="font-display text-3xl font-semibold mb-6">Privacy Policy</h1>

      <div className="space-y-6 text-sm text-inkmuted leading-relaxed">
        <p>
          This describes exactly what data PeerReview collects and what actually happens to it —
          no vague language about "third parties" we won't name.
        </p>

        <Section title="What we collect">
          <ul className="list-disc pl-5 space-y-1">
            <li>Account info: name, username, email, and a bcrypt-hashed password (we never store or see your plain-text password)</li>
            <li>Resume content: text and, if you upload a PDF/DOCX, the original file itself</li>
            <li>Activity: reviews and comments you write, XP earned, badges, job applications you log</li>
            <li>Basic technical data: IP address, used only for rate-limiting login/signup against abuse</li>
          </ul>
        </Section>

        <Section title="What we don't do">
          <ul className="list-disc pl-5 space-y-1">
            <li>We don't sell your data to anyone.</li>
            <li>We don't run third-party ad trackers or analytics pixels.</li>
            <li>We don't share your resume content with anyone except other users, and only if you marked it public.</li>
          </ul>
        </Section>

        <Section title="How your resume visibility works">
          A resume you mark <strong>public</strong> is visible to any signed-in user, including in
          the Showcase. A resume you keep <strong>private</strong> is visible only to you. The
          "anonymous" option hides your name/username from other users viewing that specific
          resume, but the resume is still stored under your account.
        </Section>

        <Section title="Cookies">
          We use exactly one cookie: a signed session token (httpOnly, so no script can read it)
          that keeps you logged in. No advertising or cross-site tracking cookies.
        </Section>

        <Section title="Where your data lives">
          Data is stored in a PostgreSQL database. Uploaded resume files are stored as binary data
          in that same database, not a separate public file host.
        </Section>

        <Section title="Your rights">
          You can ask us to export or delete your account and all associated data at any time —
          contact us through the details on our homepage. Self-service account deletion is on our
          roadmap but not built yet.
        </Section>

        <Section title="Changes to this policy">
          If what we collect or how we use it changes materially, we'll update the date at the
          top of this page.
        </Section>

        <p className="text-xs text-textFaint border-t border-line pt-6 mt-8">
          This is an accurate, good-faith description of current data practices for a small
          independent product — it isn't a substitute for advice from a qualified lawyer,
          especially if you're subject to GDPR, CCPA, or similar regulations.
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-base font-semibold text-text mb-1.5">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
