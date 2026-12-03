export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />;
}

export function TableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
      <div className="space-y-3">
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, idx) => (
            <Skeleton key={idx} className="h-4" />
          ))}
        </div>
        <div className="border-t border-slate-100 pt-3 space-y-3">
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: cols }).map((_, c) => (
                <Skeleton key={c} className="h-6" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
