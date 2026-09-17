export default function ApplicationsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-8 w-64 bg-paperdim rounded mb-2" />
      <div className="h-4 w-96 max-w-full bg-paperdim rounded mb-8" />
      <div className="h-10 w-48 bg-paperdim rounded-full mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, col) => (
          <div key={col}>
            <div className="h-4 w-16 bg-paperdim rounded mb-3" />
            <div className="space-y-3">
              <div className="h-24 bg-paperdim rounded-md border border-line" />
              <div className="h-24 bg-paperdim rounded-md border border-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
