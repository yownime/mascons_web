export default function DecisionDashboardLoading() {
  return (
    <div className="space-y-6 admin-fade-in">
      <div className="space-y-2">
        <div className="w-56 h-7 rounded-lg skeleton-box" />
        <div className="w-96 max-w-full h-4 rounded-md skeleton-box" />
      </div>

      <div
        className="rounded-2xl p-6 bg-white space-y-4"
        style={{
          border: '1px solid rgba(29,78,216,0.08)',
          boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
        }}
      >
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px] h-10 rounded-xl skeleton-box" />
          <div className="w-40 h-10 rounded-xl skeleton-box" />
          <div className="w-40 h-10 rounded-xl skeleton-box" />
        </div>
        <div className="space-y-3 pt-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl skeleton-box" />
          ))}
        </div>
      </div>
    </div>
  );
}
