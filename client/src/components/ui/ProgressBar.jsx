export default function ProgressBar({ value = 0, max = 100, showLabel = true }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  const barColor =
    pct === 0
      ? 'bg-slate-300'
      : pct <= 25
      ? 'bg-red-500'
      : pct <= 55
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="flex items-center gap-2.5">
      <div className="h-2 w-full min-w-[72px] overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-600">
          {pct}%
        </span>
      )}
    </div>
  );
}
