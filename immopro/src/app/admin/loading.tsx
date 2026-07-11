export default function AdminLoading() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="animate-pulse space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 bg-neutral-200 rounded w-48" />
            <div className="h-4 bg-neutral-100 rounded w-64" />
          </div>
          <div className="h-10 bg-neutral-200 rounded-lg w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-neutral-100 p-5">
              <div className="h-4 bg-neutral-100 rounded w-24 mb-3" />
              <div className="h-8 bg-neutral-100 rounded w-16" />
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-neutral-100 p-6">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-neutral-50 rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
