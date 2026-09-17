"use client";

import { useRouter } from "next/navigation";

export default function BackButton({
  label = "Back",
  fallbackHref,
}: {
  label?: string;
  fallbackHref?: string;
}) {
  const router = useRouter();

  function handleClick() {
    // If there's browser history to go back to, use it — this correctly
    // returns to wherever the person actually came from (dashboard,
    // showcase, a profile page, search results, etc.) instead of assuming
    // a single fixed parent route. Only fall back to a hardcoded
    // destination if there's nowhere to go back to, e.g. someone opened
    // this page directly from a shared link.
    if (fallbackHref && window.history.length <= 2) {
      router.push(fallbackHref);
    } else {
      router.back();
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className="group -ml-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-inkmuted transition-colors hover:bg-surface2 hover:text-ink active:bg-surface3"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform group-hover:-translate-x-0.5"
        aria-hidden="true"
      >
        <path
          d="M15 18l-6-6 6-6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </button>
  );
}
