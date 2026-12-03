import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layers,
  Disc,
  Ruler,
  IndianRupee,
  AlertTriangle,
  PackagePlus,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { api } from '../../services/api';
import { formatDateTime, formatINR, formatMetres, formatNumber } from '../../utils/formatters';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge, { TransactionTypeBadge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [movements, setMovements] = useState([]);
  const [trends, setTrends] = useState({ dailyMovements: [], categoryStock: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, lowRes, movRes, trendRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getLowStock({ limit: 8 }),
        api.getRecentMovements(12),
        api.getDashboardTrends(30),
      ]);
      setSummary(sumRes.data);
      setLowStock(lowRes.data || []);
      setMovements(movRes.data || []);
      setTrends(trendRes.data || { dailyMovements: [], categoryStock: [] });
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
      toast.error(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50/40">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-red-900">Unable to load dashboard</h2>
            <p className="text-sm text-red-700">{error}</p>
          </div>
          <Button variant="secondary" onClick={loadDashboard}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  const dailyChartData = (trends.dailyMovements || []).map((d) => ({
    ...d,
    label: d.date.slice(5),
  }));
  const categoryChartData = (trends.categoryStock || []).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time inventory valuation, physical roll availability, and consumption telemetry.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={() => navigate('/admin/cut')}>
            Cut Tape
          </Button>
          <Button onClick={() => navigate('/admin/receive')}>
            <PackagePlus className="h-4 w-4" />
            Add Stock
          </Button>
        </div>
      </div>

      {/* Low-stock alert banner */}
      {summary && summary.lowStockCount > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-950">
                {summary.lowStockCount} SKU{summary.lowStockCount === 1 ? '' : 's'} below minimum
                stock threshold ({summary.outOfStockCount} out of stock)
              </p>
              <p className="text-xs text-amber-800">
                Review replenishment priorities and issue purchase orders to avoid line stoppages.
              </p>
            </div>
          </div>
          <Link
            to="/admin/low-stock"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            View Low-Stock Alerts
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Active Tape SKUs"
          value={formatNumber(summary?.totalActiveProducts)}
          subtext={`${summary?.totalProducts || 0} total catalog items`}
          icon={Layers}
        />
        <StatCard
          label="Available Rolls"
          value={formatNumber(summary?.totalAvailableRolls)}
          subtext="Physical shelf rolls (> 0 m)"
          icon={Disc}
          tone="accent"
        />
        <StatCard
          label="Available Metres"
          value={formatMetres(summary?.totalAvailableMetres)}
          subtext="Sum of remaining roll lengths"
          icon={Ruler}
        />
        <StatCard
          label="Inventory Value (Cost)"
          value={formatINR(summary?.totalInventoryValue)}
          subtext={`Sell value: ${formatINR(summary?.potentialSellingValue)}`}
          icon={IndianRupee}
          tone="navy"
        />
        <StatCard
          label="Low / Out-of-Stock"
          value={formatNumber(summary?.lowStockCount)}
          subtext={`${summary?.outOfStockCount || 0} out of stock`}
          icon={AlertTriangle}
          tone={summary?.lowStockCount > 0 ? 'danger' : 'default'}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              30-Day Stock Flow (Received vs Consumed)
            </h2>
            <p className="text-xs text-slate-500">Daily tape metres received and cut on floor</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cutGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  formatter={(value) => `${Number(value).toFixed(1)} m`}
                  contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="received"
                  name="Received (m)"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#recGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="consumed"
                  name="Cut / Consumed (m)"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#cutGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Available Stock by Tape Category
            </h2>
            <p className="text-xs text-slate-500">Top 8 categories by total metres on shelf</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 5, right: 16, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={120}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value) => `${Number(value).toFixed(1)} m`}
                  contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="totalMetres" name="Available (m)" fill="#0A122A" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Grid: Low Stock & Recent Movements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="p-0" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Priority Low-Stock Items</h2>
              <p className="text-xs text-slate-500">SKUs below minimum threshold (metres)</p>
            </div>
            <Link
              to="/admin/low-stock"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View All →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">All active SKUs are above minimum stock.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStock.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-600">
                        {item.sku}
                      </span>
                      <Badge variant={item.severity === 'critical' ? 'danger' : 'warning'}>
                        {item.totalAvailableLength <= 0 ? 'Out of Stock' : 'Low Stock'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Current: <strong>{formatMetres(item.totalAvailableLength)}</strong> / Min:{' '}
                      {item.minStockLevel} m
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/admin/receive?productId=${item._id}`)}
                  >
                    Add Stock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card padding="p-0" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Stock Movements</h2>
              <p className="text-xs text-slate-500">Latest 12 ledger events</p>
            </div>
            <Link
              to="/admin/history"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Full Ledger →
            </Link>
          </div>
          {movements.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No stock movements recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {movements.map((tx) => (
                <div
                  key={tx._id}
                  className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <TransactionTypeBadge type={tx.type} />
                      <span className="font-mono text-xs font-semibold text-slate-700">
                        {tx.rollId}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium text-slate-900">
                      {tx.product?.name || 'Tape Product'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {tx.performedBy} · {formatDateTime(tx.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold tabular-nums text-slate-900">
                      {tx.type === 'RECEIPT' ? '+' : tx.type === 'CUT' || tx.type === 'DAMAGE' ? '-' : ''}
                      {formatMetres(tx.quantityMetres)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {tx.lengthBefore} → {tx.lengthAfter} m
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
