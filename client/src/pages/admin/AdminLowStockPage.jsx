import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, PackagePlus, Check } from 'lucide-react';
import { api } from '../../services/api';
import { formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function AdminLowStockPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingThresholds, setEditingThresholds] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchLowStock = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getLowStock({ limit: 200 });
      const list = res.data || [];
      setItems(list);
      const map = {};
      list.forEach((p) => {
        map[p._id] = String(p.minStockLevel);
      });
      setEditingThresholds(map);
    } catch (err) {
      toast.error(err.message || 'Failed to load low-stock alerts.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchLowStock();
  }, [fetchLowStock]);

  const handleSaveThreshold = async (product) => {
    const val = Number(editingThresholds[product._id]);
    if (Number.isNaN(val) || val < 0) {
      toast.error('Minimum stock level cannot be negative.');
      return;
    }
    setSavingId(product._id);
    try {
      await api.updateProduct(product._id, { minStockLevel: val });
      toast.success(`Updated minimum threshold for ${product.sku} to ${val} m`);
      await fetchLowStock();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to update threshold.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">Low-Stock Alerts</h1>
            <Badge variant={items.length > 0 ? 'danger' : 'success'}>
              {items.length} Alert{items.length === 1 ? '' : 's'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Products where total available length (m) is below minimum stock level, or zero stock.
            Adjust thresholds inline or restock immediately.
          </p>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : items.length === 0 ? (
        <Card className="py-12 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-emerald-500" />
          <h2 className="mt-3 text-base font-bold text-slate-900">All Stock Levels Healthy</h2>
          <p className="mt-1 text-sm text-slate-500">
            Every active tape SKU meets or exceeds its configured minimum stock level.
          </p>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="mb-scrollbar overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Severity
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    SKU &amp; Product
                  </th>
                  <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Current (m)
                  </th>
                  <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Deficit (m)
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Min Stock Level (m)
                  </th>
                  <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <Badge variant={item.severity === 'critical' ? 'danger' : 'warning'}>
                        {item.totalAvailableLength <= 0
                          ? 'CRITICAL · OUT'
                          : item.severity === 'critical'
                          ? 'CRITICAL'
                          : 'WARNING'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-slate-600">{item.sku}</p>
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.category} · {item.availableRolls} avail. rolls
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                      {formatMetres(item.totalAvailableLength)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-red-600">
                      -{formatMetres(item.deficitMetres)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          aria-label={`Minimum stock for ${item.sku}`}
                          value={editingThresholds[item._id] ?? ''}
                          onChange={(e) =>
                            setEditingThresholds((prev) => ({
                              ...prev,
                              [item._id]: e.target.value,
                            }))
                          }
                          className="min-h-[38px] w-24 rounded-lg border border-slate-300 px-2.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={savingId === item._id}
                          onClick={() => handleSaveThreshold(item)}
                          aria-label={`Save minimum stock for ${item.sku}`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        size="sm"
                        onClick={() => navigate(`/admin/receive?productId=${item._id}`)}
                      >
                        <PackagePlus className="h-3.5 w-3.5" />
                        Restock
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
