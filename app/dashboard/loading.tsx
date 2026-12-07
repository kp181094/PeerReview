export default function DashboardLoading() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-10 sm:py-12 animate-pulse">
      {/* Mirrors the real dashboard's shape so the swap from skeleton to content
          does not visibly reflow the page. */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div>
          <div className="h-3 w-24 bg-surface2 rounded" />
          <div className="h-9 w-72 max-w-full bg-surface2 rounded mt-3" />
        </div>
        <div className="w-full sm:w-64 shrink-0">
          <div className="h-4 w-32 bg-surface2 rounded mb-2.5" />
          <div className="h-1.5 w-full bg-surface2 rounded-full" />
        </div>
      </div>

      <div className="h-[5.75rem] panel mt-8" />
      <div className="h-12 rounded-xl bg-surface/60 mt-4" />
      <div className="h-24 panel mt-8" />

      <div className="h-8 w-48 bg-surface2 rounded mt-12 mb-5" />
      <div className="grid sm:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-36 panel" />
        ))}
      </div>
    </div>
  );
}
