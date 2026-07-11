export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero skeleton */}
      <div className="h-[600px] bg-gradient-to-br from-brand-600 to-brand-800 animate-pulse" />

      {/* Estates section skeleton */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="h-8 bg-neutral-200 rounded w-64 mx-auto mb-3" />
          <div className="h-4 bg-neutral-100 rounded w-48 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-neutral-100 overflow-hidden">
              <div className="h-52 bg-neutral-100 animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-neutral-100 rounded w-3/4" />
                <div className="h-3 bg-neutral-100 rounded w-1/2" />
                <div className="flex gap-2">
                  <div className="h-6 bg-neutral-100 rounded w-16" />
                  <div className="h-6 bg-neutral-100 rounded w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
