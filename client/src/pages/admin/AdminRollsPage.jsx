import { useCallback, useEffect, useState } from 'react';
import { Search, AlertOctagon, SlidersHorizontal, History } from 'lucide-react';
import { api } from '../../services/api';
import { formatDate, formatDateTime, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import { RollStatusBadge, TransactionTypeBadge } from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import { Modal, Drawer } from '../../components/ui/Modal';
import { Input, Textarea } from '../../components/ui/FormControls';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function AdminRollsPage() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // History drawer
  const [rollHistory, setRollHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Damage modal
  const [damageTarget, setDamageTarget] = useState(null);
  const [damageReason, setDamageReason] = useState('');
  const [damageBy, setDamageBy] = useState('Admin');
  const [damageSaving, setDamageSaving] = useState(false);

  // Adjust / Restore modal
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [adjustLength, setAdjustLength] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustBy, setAdjustBy] = useState('Admin');
  const [adjustSaving, setAdjustSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchRolls = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getRolls({
        search: debouncedSearch,
        status,
        page,
        limit: 25,
      });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 25, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load rolls.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page, toast]);

  useEffect(() => {
    fetchRolls();
  }, [fetchRolls]);

  const openHistory = async (rollId) => {
    setRollHistory({ rollId });
    setHistoryLoading(true);
    try {
      const res = await api.getRoll(rollId);
      setRollHistory(res.data);
    } catch (err) {
      toast.error(err.message || 'Failed to load roll history.');
      setRollHistory(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const submitDamage = async (e) => {
    e.preventDefault();
    if (damageReason.trim().length < 3) {
      toast.error('Please enter a damage reason (at least 3 characters).');
      return;
    }
    setDamageSaving(true);
    try {
      const res = await api.markRollDamaged(damageTarget._id, {
        reason: damageReason.trim(),
        performedBy: damageBy.trim() || 'Admin',
        portal: 'admin',
      });
      toast.success(res.message);
      setDamageTarget(null);
      setDamageReason('');
      fetchRolls();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to mark roll damaged.');
    } finally {
      setDamageSaving(false);
    }
  };

  const submitAdjust = async (e) => {
    e.preventDefault();
    const num = Number(adjustLength);
    if (adjustLength === '' || Number.isNaN(num) || num < 0) {
      toast.error('Enter a valid non-negative length.');
      return;
    }
    if (adjustReason.trim().length < 3) {
      toast.error('Adjustment reason is required (at least 3 characters).');
      return;
    }
    setAdjustSaving(true);
    try {
      const res = await api.adjustRollLength(adjustTarget._id, {
        newLength: num,
        reason: adjustReason.trim(),
        performedBy: adjustBy.trim() || 'Admin',
        portal: 'admin',
      });
      toast.success(res.message);
      setAdjustTarget(null);
      setAdjustReason('');
      fetchRolls();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to adjust roll.');
    } finally {
      setAdjustSaving(false);
    }
  };

  const columns = [
    {
      key: 'rollId',
      label: 'Roll ID',
      render: (r) => (
        <button
          type="button"
          onClick={() => openHistory(r.rollId)}
          className="font-mono text-xs font-bold text-blue-700 hover:underline"
        >
          {r.rollId}
        </button>
      ),
    },
    {
      key: 'product',
      label: 'Product',
      render: (r) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-slate-900">{r.product?.name || '—'}</p>
          <p className="font-mono text-xs text-slate-500">{r.product?.sku}</p>
        </div>
      ),
    },
    {
      key: 'vendor',
      label: 'Vendor',
      render: (r) => <span className="text-xs text-slate-600">{r.vendor?.name || '—'}</span>,
    },
    {
      key: 'remainingLength',
      label: 'Remaining / Original',
      render: (r) => (
        <div className="min-w-[160px] space-y-1">
          <div className="flex justify-between text-xs">
            <strong className="text-slate-900">{formatMetres(r.remainingLength)}</strong>
            <span className="text-slate-500">{formatMetres(r.originalLength)}</span>
          </div>
          <ProgressBar value={r.remainingLength} max={r.originalLength} showLabel={false} />
        </div>
      ),
    },
    {
      key: 'receivedAt',
      label: 'Received',
      render: (r) => <span className="text-xs text-slate-600">{formatDate(r.receivedAt)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <RollStatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openHistory(r.rollId)}
            title="View Roll Ledger"
          >
            <History className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setAdjustTarget(r);
              setAdjustLength(String(r.remainingLength));
              setAdjustReason('');
            }}
            title={r.status === 'damaged' ? 'Restore / Adjust Roll' : 'Adjust Length'}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </Button>
          {r.status === 'available' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setDamageTarget(r);
                setDamageReason('');
              }}
              title="Mark Damaged"
            >
              <AlertOctagon className="h-3.5 w-3.5 text-red-600" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Physical Rolls &amp; Adjustments
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect {meta.total} serialized rolls, mark damaged stock, adjust physical measurements,
          or restore damaged rolls back to shelf inventory.
        </p>
      </div>

      <Card padding="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search Roll ID (e.g. MB-VHB...), SKU, or product name..."
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">All Roll Statuses</option>
            <option value="available">Available</option>
            <option value="depleted">Depleted (0 m)</option>
            <option value="damaged">Damaged</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : (
        <>
          <Table columns={columns} data={items} />
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={meta.limit}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Damage Modal */}
      <Modal
        open={Boolean(damageTarget)}
        onClose={() => setDamageTarget(null)}
        title={`Mark Roll Damaged: ${damageTarget?.rollId || ''}`}
        subtitle="Removes remaining length from available inventory and logs a permanent DAMAGE ledger event."
      >
        <form onSubmit={submitDamage} className="space-y-4">
          <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            Current remaining length: <strong>{formatMetres(damageTarget?.remainingLength)}</strong>.
            This will be written off from available inventory.
          </p>
          <Textarea
            label="Damage Reason"
            required
            placeholder="e.g. Edge delamination / water ingress / crushed core"
            value={damageReason}
            onChange={(e) => setDamageReason(e.target.value)}
          />
          <Input
            label="Reported By"
            value={damageBy}
            onChange={(e) => setDamageBy(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setDamageTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={damageSaving}>
              Mark Damaged
            </Button>
          </div>
        </form>
      </Modal>

      {/* Adjust / Restore Modal */}
      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={
          adjustTarget?.status === 'damaged'
            ? `Restore / Adjust Damaged Roll: ${adjustTarget?.rollId}`
            : `Adjust Roll Length: ${adjustTarget?.rollId || ''}`
        }
        subtitle="Writes an ADJUSTMENT entry to the immutable ledger with before/after lengths."
      >
        <form onSubmit={submitAdjust} className="space-y-4">
          <Input
            label="Corrected Remaining Length"
            required
            type="number"
            min="0"
            step="0.01"
            unit="metres"
            value={adjustLength}
            onChange={(e) => setAdjustLength(e.target.value)}
          />
          <Textarea
            label="Mandatory Reason"
            required
            placeholder="e.g. Physical audit count correction / trimmed outer wrap and restored usable roll"
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
          />
          <Input
            label="Adjusted By"
            value={adjustBy}
            onChange={(e) => setAdjustBy(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAdjustTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={adjustSaving}>
              Save Adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Roll History Drawer */}
      <Drawer
        open={Boolean(rollHistory)}
        onClose={() => setRollHistory(null)}
        title={rollHistory?.rollId || 'Roll Audit Trail'}
        subtitle={
          rollHistory?.product
            ? `${rollHistory.product.name} (${rollHistory.product.sku})`
            : ''
        }
      >
        {historyLoading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : rollHistory?.history ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div>
                <span className="text-slate-500">Vendor</span>
                <p className="font-semibold text-slate-900">{rollHistory.vendor?.name || '—'}</p>
              </div>
              <div>
                <span className="text-slate-500">Invoice</span>
                <p className="font-mono font-semibold text-slate-900">
                  {rollHistory.purchase?.invoiceNumber || '—'}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Remaining / Original</span>
                <p className="font-semibold text-slate-900">
                  {formatMetres(rollHistory.remainingLength)} /{' '}
                  {formatMetres(rollHistory.originalLength)}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Status</span>
                <div className="mt-0.5">
                  <RollStatusBadge status={rollHistory.status} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Transaction Timeline</h3>
              {rollHistory.history.map((tx) => (
                <div
                  key={tx._id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <TransactionTypeBadge type={tx.type} />
                    <span className="text-slate-500">{formatDateTime(tx.createdAt)}</span>
                  </div>
                  <p className="mt-2 font-semibold text-slate-900">
                    {tx.lengthBefore} m → {tx.lengthAfter} m (Qty: {tx.quantityMetres} m)
                  </p>
                  {tx.reason && <p className="mt-1 text-slate-600">{tx.reason}</p>}
                  <p className="mt-1 text-slate-400">
                    By {tx.performedBy} {tx.referenceNumber ? `· Ref ${tx.referenceNumber}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
