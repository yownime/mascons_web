export default function AdminLoading() {
  return (
    <div className="space-y-8 admin-fade-in">
      {/* Banner Skeleton */}
      <div
        className="rounded-2xl p-8 h-44 flex flex-col justify-between"
        style={{
          background: 'linear-gradient(135deg, rgba(10,22,40,0.92), rgba(30,58,138,0.88))',
          boxShadow: '0 8px 40px rgba(29,78,216,0.12)',
        }}
      >
        <div className="w-28 h-6 rounded-full bg-white/15 animate-pulse" />
        <div className="space-y-3">
          <div className="w-72 max-w-full h-8 rounded-xl bg-white/15 animate-pulse" />
          <div className="w-96 max-w-full h-4 rounded-lg bg-white/10 animate-pulse" />
        </div>
      </div>

      {/* Stat Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white"
            style={{
              border: '1px solid rgba(29,78,216,0.08)',
              boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl skeleton-box" />
              <div className="w-16 h-4 rounded-md skeleton-box" />
            </div>
            <div className="w-24 h-3 rounded-md skeleton-box mb-2" />
            <div className="w-16 h-8 rounded-lg skeleton-box" />
            <div className="mt-4 h-1 rounded-full skeleton-box" />
          </div>
        ))}
      </div>

      {/* Main Two-Column Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          className="lg:col-span-2 rounded-2xl p-6 bg-white space-y-4"
          style={{
            border: '1px solid rgba(29,78,216,0.08)',
            boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-40 h-5 rounded-lg skeleton-box" />
            <div className="w-24 h-4 rounded-md skeleton-box" />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl skeleton-box" />
          ))}
        </div>

        <div
          className="rounded-2xl p-6 bg-white space-y-3"
          style={{
            border: '1px solid rgba(29,78,216,0.08)',
            boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
          }}
        >
          <div className="w-32 h-5 rounded-lg skeleton-box mb-4" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton-box" />
          ))}
        </div>
      </div>
    </div>
  );
}
