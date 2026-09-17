export default function ShowcaseLoading() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-3 w-32 bg-paperdim rounded mb-2" />
      <div className="h-8 w-64 bg-paperdim rounded mb-2" />
      <div className="h-4 w-96 max-w-full bg-paperdim rounded mb-8" />
      <div className="grid sm:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 bg-paperdim rounded-md border border-line" />
        ))}
      </div>
    </div>
  );
}
