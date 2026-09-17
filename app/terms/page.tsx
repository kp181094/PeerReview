export const metadata = { title: "Terms of Service — PeerReview" };

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-16 prose-terms">
      <p className="commit-tag text-textFaint mb-2">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
      <h1 className="font-display text-3xl font-semibold mb-6">Terms of Service</h1>

      <div className="space-y-6 text-sm text-inkmuted leading-relaxed">
        <p>
          These terms are written in plain language on purpose. This is a small, independently
          run product — treat this as a straightforward description of how PeerReview works, not
          dense legal boilerplate.
        </p>

        <Section title="1. What PeerReview is">
          PeerReview lets you upload a resume, get an automated feedback score, and receive
          reviews and inline comments from other people using the site. Reviewing and commenting
          earns you XP, levels, and badges. It's free to use.
        </Section>

        <Section title="2. Your account">
          You're responsible for keeping your password secure and for anything that happens
          under your account. Don't share your login. You must be old enough to legally use
          online services in your country to create an account.
        </Section>

        <Section title="3. Content you upload">
          You keep ownership of any resume, text, or file you upload. By uploading a resume and
          marking it <strong>public</strong>, you're giving other users permission to view it,
          rate it, and leave comments on it — that's the entire point of the product. If you mark
          a resume <strong>private</strong>, only you can see it. You can delete your content at
          any time by contacting us (self-service deletion isn't built yet — see the Roadmap on
          our homepage).
        </Section>

        <Section title="4. Acceptable use">
          Don't upload content that isn't actually a resume/CV, content you don't have the right
          to share, or anything illegal, harassing, or intended to abuse the review/XP system
          (e.g. fake accounts to review your own resume for reputation). We may remove content or
          suspend accounts that violate this.
        </Section>

        <Section title="5. Reviews and comments">
          Reviews and inline comments are written by other users, not by us, and reflect their
          own opinions. We don't guarantee their accuracy or usefulness. Be constructive — this
          only works if people trust the feedback they get.
        </Section>

        <Section title="6. The AI feedback feature">
          Resume scoring, job-match percentages, and interview question suggestions are generated
          by automated heuristics running on your resume text. They're a starting point, not a
          guarantee of interview or job success, and shouldn't be your only source of feedback.
        </Section>

        <Section title="7. No warranty">
          PeerReview is provided as-is. We do our best to keep it running and your data safe, but
          we can't promise the service will always be available, bug-free, or error-free.
        </Section>

        <Section title="8. Changes">
          We may update these terms as the product changes. Material changes will be reflected
          with an updated "last updated" date above.
        </Section>

        <Section title="9. Contact">
          Questions about these terms? Reach out through the contact details on our homepage.
        </Section>

        <p className="text-xs text-textFaint border-t border-line pt-6 mt-8">
          This document is a good-faith, plain-language starting point and isn't a substitute for
          advice from a qualified lawyer — review it with one before relying on it for a live,
          revenue-generating product.
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-base font-semibold text-text mb-1.5">{title}</h2>
      <p>{children}</p>
    </section>
  );
}
