import Link from "next/link";

export const metadata = { title: "Page not found — PeerReview" };

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-5 py-28 sm:py-32 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-display-md mt-4">This page does not exist</h1>
      <p className="text-body text-textMuted mt-4">
        The link may be broken, or the resume it pointed to was deleted or made private by its
        owner.
      </p>
      <div className="flex items-center justify-center gap-3 mt-9 flex-wrap">
        <Link href="/" className="btn btn-primary">
          Back home
        </Link>
        <Link href="/showcase" className="btn btn-secondary">
          Browse the showcase
        </Link>
      </div>
    </div>
  );
}
