export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'default',
  className = '',
}) {
  const toneStyles = {
    default: 'border-slate-200 bg-white',
    accent: 'border-blue-200 bg-blue-50/40',
    warning: 'border-amber-200 bg-amber-50/50',
    danger: 'border-red-200 bg-red-50/50',
    navy: 'border-[#1B2B57] bg-[#0A122A] text-white',
  };

  const iconBg = {
    default: 'bg-slate-100 text-slate-700',
    accent: 'bg-blue-100 text-blue-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    navy: 'bg-white/10 text-blue-300',
  };

  const isDark = tone === 'navy';

  return (
    <div
      className={`rounded-2xl border p-5 shadow-xs transition-shadow hover:shadow-sm ${
        toneStyles[tone] || toneStyles.default
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
            {label}
          </p>
          <p className={`mt-2 font-display text-2xl font-bold tabular-nums sm:text-3xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {value}
          </p>
          {subtext && (
            <p className={`mt-1 text-xs ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              {subtext}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg[tone] || iconBg.default}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
