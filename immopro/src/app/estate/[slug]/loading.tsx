export default function EstateDetailLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="animate-pulse space-y-6">
        {/* Breadcrumb */}
        <div className="flex gap-2">
          <div className="h-4 bg-neutral-100 rounded w-12" />
          <div className="h-4 bg-neutral-100 rounded w-4" />
          <div className="h-4 bg-neutral-100 rounded w-24" />
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-80 bg-neutral-100 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-36 bg-neutral-100 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-8 bg-neutral-100 rounded w-3/4" />
            <div className="h-4 bg-neutral-100 rounded w-1/2" />
            <div className="h-32 bg-neutral-50 rounded-xl" />
          </div>
          <div className="space-y-4">
            <div className="h-48 bg-white rounded-xl border border-neutral-100" />
          </div>
        </div>
      </div>
    </div>
  )
}
