export default function SessionsLoading() {
  return (
    <div className="space-y-6 admin-fade-in">
      <div className="space-y-2">
        <div className="w-36 h-7 rounded-lg skeleton-box" />
        <div className="w-72 max-w-full h-4 rounded-md skeleton-box" />
      </div>

      {/* Create Session Card Skeleton */}
      <div
        className="p-6 rounded-2xl bg-white space-y-4"
        style={{
          border: '1px solid rgba(29,78,216,0.08)',
          boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
        }}
      >
        <div className="w-36 h-5 rounded-md skeleton-box" />
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[220px] h-10 rounded-xl skeleton-box" />
          <div className="w-48 h-10 rounded-xl skeleton-box" />
          <div className="w-44 h-10 rounded-xl skeleton-box" />
          <div className="w-32 h-10 rounded-xl skeleton-box" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div
        className="rounded-2xl overflow-hidden bg-white p-6 space-y-3"
        style={{
          border: '1px solid rgba(29,78,216,0.08)',
          boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
        }}
      >
        <div className="w-44 h-5 rounded-md skeleton-box mb-4" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl skeleton-box" />
        ))}
      </div>
    </div>
  );
}
