export default function ResultsLoading() {
  return (
    <div className="space-y-6 admin-fade-in">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <div className="w-36 h-7 rounded-lg skeleton-box" />
          <div className="w-80 max-w-full h-4 rounded-md skeleton-box" />
        </div>
        <div className="hidden md:block w-28 h-9 rounded-xl skeleton-box" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl p-6 bg-white space-y-5"
            style={{
              border: '1px solid rgba(29,78,216,0.08)',
              boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
            }}
          >
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 rounded-xl skeleton-box" />
              <div className="w-20 h-6 rounded-lg skeleton-box" />
            </div>
            <div className="space-y-2">
              <div className="w-36 h-5 rounded-md skeleton-box" />
              <div className="w-24 h-4 rounded-md skeleton-box" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
