const BADGE_VARIANTS = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  danger: 'bg-red-50 text-red-700 ring-red-600/20',
  info: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  navy: 'bg-[#0A122A] text-white ring-[#0A122A]',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StockStateBadge({ stockState }) {
  if (stockState === 'out') return <Badge variant="danger">Out of Stock</Badge>;
  if (stockState === 'low') return <Badge variant="warning">Low Stock</Badge>;
  return <Badge variant="success">In Stock</Badge>;
}

export function RollStatusBadge({ status }) {
  if (status === 'damaged') return <Badge variant="danger">Damaged</Badge>;
  if (status === 'depleted') return <Badge variant="neutral">Depleted</Badge>;
  return <Badge variant="success">Available</Badge>;
}

export function TransactionTypeBadge({ type }) {
  if (type === 'RECEIPT') return <Badge variant="success">RECEIPT</Badge>;
  if (type === 'CUT') return <Badge variant="info">CUT</Badge>;
  if (type === 'DAMAGE') return <Badge variant="danger">DAMAGE</Badge>;
  return <Badge variant="warning">ADJUSTMENT</Badge>;
}
