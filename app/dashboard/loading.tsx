export default function DashboardLoading() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-8 w-72 bg-paperdim rounded mb-6" />
      <div className="h-1.5 w-full max-w-md bg-paperdim rounded-full mb-8" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 bg-paperdim rounded-md border border-line" />
        ))}
      </div>

      <div className="h-24 bg-paperdim rounded-md border border-line mb-10" />

      <div className="h-6 w-40 bg-paperdim rounded mb-4" />
      <div className="grid sm:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-paperdim rounded-md border border-line" />
        ))}
      </div>
    </div>
  );
}
