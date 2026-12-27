
export default function AdminDashboardLoading() {
  return (
    <main className="min-h-screen bg-[#F8FAF7] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 space-y-3">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-gray-200" />
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
              <div className="mb-3 h-4 w-2/3 animate-pulse rounded bg-gray-200" />
              <div className="h-8 w-1/2 animate-pulse rounded bg-gray-200" />
            </div>
          ))}
        </div>

        {/* Dashboard Table */}
        <div className="mt-8 overflow-hidden rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-6 h-6 w-48 animate-pulse rounded bg-gray-200" />

          {/* Table Header */}
          <div className="mb-5 hidden grid-cols-5 gap-4 border-b border-gray-100 pb-4 md:grid">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-4 animate-pulse rounded bg-gray-200"
              />
            ))}
          </div>

          {/* Table Rows */}
          <div className="space-y-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-gray-200" />
                </div>
                <div className="hidden h-5 w-20 animate-pulse rounded bg-gray-200 sm:block" />
                <div className="hidden h-5 w-24 animate-pulse rounded bg-gray-200 md:block" />
                <div className="h-7 w-16 animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
