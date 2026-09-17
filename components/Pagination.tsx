import Link from "next/link";

function pageList(current: number, total: number): (number | "ellipsis")[] {
  const out: (number | "ellipsis")[] = [];
  const rangeStart = Math.max(2, current - 1);
  const rangeEnd = Math.min(total - 1, current + 1);

  out.push(1);
  if (rangeStart > 2) out.push("ellipsis");
  for (let i = rangeStart; i <= rangeEnd; i++) out.push(i);
  if (rangeEnd < total - 1) out.push("ellipsis");
  if (total > 1) out.push(total);

  return out;
}

export default function Pagination({
  basePath,
  page,
  totalPages,
  params,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const hrefFor = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params ?? {})) {
      if (v) sp.set(k, v);
    }
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };

  const items = pageList(page, totalPages);
  const arrowBase =
    "inline-flex items-center justify-center w-9 h-9 rounded-md border border-line text-sm transition-colors";
  const numBase =
    "inline-flex items-center justify-center min-w-[36px] h-9 px-2 rounded-md text-sm transition-colors";

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-8" aria-label="Pagination">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} aria-label="Previous page" className={`${arrowBase} hover:border-borderHover hover:bg-surface2`}>
          &lt;
        </Link>
      ) : (
        <span aria-hidden="true" className={`${arrowBase} text-textFaint opacity-40`}>&lt;</span>
      )}

      {items.map((it, i) =>
        it === "ellipsis" ? (
          <span key={`e${i}`} className="inline-flex items-center justify-center w-6 h-9 text-textFaint text-sm select-none">
            …
          </span>
        ) : it === page ? (
          <span key={it} aria-current="page" className={`${numBase} border border-accent bg-accent text-bg font-medium`}>
            {it}
          </span>
        ) : (
          <Link key={it} href={hrefFor(it)} className={`${numBase} border border-line text-inkmuted hover:border-borderHover hover:bg-surface2 hover:text-ink`}>
            {it}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} aria-label="Next page" className={`${arrowBase} hover:border-borderHover hover:bg-surface2`}>
          &gt;
        </Link>
      ) : (
        <span aria-hidden="true" className={`${arrowBase} text-textFaint opacity-40`}>&gt;</span>
      )}
    </nav>
  );
}
