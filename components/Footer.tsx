import Link from "next/link";
import Logo from "./Logo";
import { LinkedInIcon, GitHubIcon, InstagramIcon } from "./icons/SocialIcons";

// Replace these with your real profile/org URLs before deploying.
const SOCIAL_LINKS = {
  linkedin: "https://linkedin.com/company/peerreview",
  github: "https://github.com/peerreview",
  instagram: "https://instagram.com/peerreview",
};

export default function Footer() {
  return (
    <footer className="mt-24 shadow-[0_-1px_0_0_rgba(255,255,255,0.06)]">
      <div className="max-w-7xl mx-auto px-5 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <Logo size="sm" />
            <p className="text-sm text-inkmuted mt-3 max-w-xs leading-relaxed">
              Resume review the way code review works. Upload a version, get real feedback on
              specific lines, push a better one.
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-inkmuted hover:text-ink transition-colors"
              >
                <LinkedInIcon className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-inkmuted hover:text-ink transition-colors"
              >
                <GitHubIcon className="w-5 h-5" />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-inkmuted hover:text-ink transition-colors"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="overline mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-inkmuted">
              <li><Link href="/showcase" className="hover:text-ink transition-colors">Showcase</Link></li>
              <li><Link href="/leaderboard" className="hover:text-ink transition-colors">Leaderboard</Link></li>
              <li><Link href="/register" className="hover:text-ink transition-colors">Upload a resume</Link></li>
              <li><Link href="/register" className="hover:text-ink transition-colors">Job application tracker</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="overline mb-4">Get started</h3>
            <ul className="space-y-2 text-sm text-inkmuted">
              <li><Link href="/register" className="hover:text-ink transition-colors">Create an account</Link></li>
              <li><Link href="/login" className="hover:text-ink transition-colors">Log in</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="overline mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-inkmuted">
              <li><Link href="/terms" className="hover:text-ink transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-ink transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 shadow-[0_-1px_0_0_rgba(255,255,255,0.06)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-textFaint">© {new Date().getFullYear()} PeerReview. All rights reserved.</p>
          <p className="commit-tag text-xs text-textFaint">Build better resumes. Together.</p>
        </div>
      </div>
    </footer>
  );
}
