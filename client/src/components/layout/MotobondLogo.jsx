export default function MotobondLogo({ dark = false, compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={dark ? '#172554' : '#0A122A'} />
        <circle cx="32" cy="32" r="20" stroke="#2563EB" strokeWidth="5.5" />
        <circle cx="32" cy="32" r="9" stroke="#F59E0B" strokeWidth="4.5" />
        <path d="M44 44L54 52" stroke="#60A5FA" strokeWidth="5.5" strokeLinecap="round" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block font-display text-base font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            MOTOBOND
          </span>
          <span
            className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${
              dark ? 'text-blue-300' : 'text-slate-500'
            }`}
          >
            Industries
          </span>
        </div>
      )}
    </div>
  );
}
