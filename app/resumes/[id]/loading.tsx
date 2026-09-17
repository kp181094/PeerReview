export default function ResumeDetailLoading() {
  return (
    <div className="max-w-4xl mx-auto px-5 py-10 animate-pulse">
      <div className="h-3 w-32 bg-paperdim rounded mb-2" />
      <div className="h-8 w-80 max-w-full bg-paperdim rounded mb-6" />

      <div className="flex gap-3 mb-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-12 h-12 rounded-full bg-paperdim" />
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 h-80 bg-paperdim rounded-md border border-line" />
        <div className="space-y-4">
          <div className="h-32 bg-paperdim rounded-md border border-line" />
          <div className="h-32 bg-paperdim rounded-md border border-line" />
        </div>
      </div>
    </div>
  );
}
