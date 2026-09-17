export default function LeaderboardLoading() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-3 w-32 bg-paperdim rounded mb-2" />
      <div className="h-8 w-64 bg-paperdim rounded mb-2" />
      <div className="h-4 w-96 max-w-full bg-paperdim rounded mb-8" />
      <div className="border border-line rounded-md divide-y divide-line overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 bg-paperdim" />
        ))}
      </div>
    </div>
  );
}
