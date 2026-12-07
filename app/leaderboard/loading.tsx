export default function LeaderboardLoading() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-3 w-32 bg-surface2 rounded mb-2" />
      <div className="h-8 w-64 bg-surface2 rounded mb-2" />
      <div className="h-4 w-96 max-w-full bg-surface2 rounded mb-8" />
      <div className="panel divide-y divide-[rgba(255,255,255,0.06)] overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 bg-surface2" />
        ))}
      </div>
    </div>
  );
}
