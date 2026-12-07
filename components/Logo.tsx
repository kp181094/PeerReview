interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZES = {
  sm: { box: 28, icon: 16, text: "text-base" },
  md: { box: 34, icon: 19, text: "text-lg" },
  lg: { box: 48, icon: 27, text: "text-2xl" },
};

/**
 * PeerReview's mark: a pull-request / merge glyph (two nodes joined by a
 * branch curve) — the same visual language developers already associate
 * with code review, applied to resumes. The mark sits in a solid badge — a
 * gradient badge plus a glow reads as decoration; a flat mark reads as a
 * logo. The wordmark stays a single colour so it holds at 28px.
 */
export default function Logo({ size = "md", showWordmark = true, className = "" }: LogoProps) {
  const { box, icon, text } = SIZES[size];

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className="relative flex items-center justify-center rounded-[10px] bg-text shrink-0"
        style={{ width: box, height: box }}
      >
        <svg
          width={icon}
          height={icon}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="6" cy="6" r="2.6" stroke="#08080B" strokeWidth="1.9" />
          <circle cx="18" cy="18" r="2.6" stroke="#08080B" strokeWidth="1.9" />
          <line x1="6" y1="9" x2="6" y2="21" stroke="#08080B" strokeWidth="1.9" strokeLinecap="round" />
          <path
            d="M13 6h3a2 2 0 0 1 2 2v7"
            stroke="#08080B"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {showWordmark && (
        <span className={`font-display font-semibold tracking-[-0.025em] ${text}`}>
          <span className="text-text">Peer</span>
          <span className="text-textMuted">Review</span>
        </span>
      )}
    </span>
  );
}
