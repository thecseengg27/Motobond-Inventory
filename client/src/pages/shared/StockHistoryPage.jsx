import { useCallback, useEffect, useState } from 'react';
import { Download, Search, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateTime, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import { TransactionTypeBadge } from '../../components/ui/Badge';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function StockHistoryPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [type, setType] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTransactions({
        type,
        search: debouncedSearch,
        startDate,
        endDate,
        page,
        limit: 25,
      });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 25, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load stock transactions.');
      toast.error(err.message || 'Failed to load stock transactions.');
    } finally {
      setLoading(false);
    }
  }, [type, debouncedSearch, startDate, endDate, page, toast]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleExportCsv = async () => {
    try {
      const res = await api.getTransactions({
        type,
        search: debouncedSearch,
        startDate,
        endDate,
        page: 1,
        limit: 200,
      });
      const rows = res.data || [];
      if (rows.length === 0) {
        toast.info('No transactions to export.');
        return;
      }
      const header = [
        'Date',
        'Type',
        'SKU',
        'Product',
        'Roll ID',
        'Quantity (m)',
        'Before (m)',
        'After (m)',
        'Vendor',
        'Performed By',
        'Portal',
        'Reference',
        'Reason',
      ];
      const csvRows = [
        header.join(','),
        ...rows.map((r) =>
          [
            new Date(r.createdAt).toISOString(),
            r.type,
            r.product?.sku || '',
            `"${String(r.product?.name || '').replace(/"/g, '""')}"`,
            r.rollId,
            r.quantityMetres,
            r.lengthBefore,
            r.lengthAfter,
            `"${String(r.vendor?.name || '').replace(/"/g, '""')}"`,
            `"${String(r.performedBy || '').replace(/"/g, '""')}"`,
            r.portal,
            `"${String(r.referenceNumber || '').replace(/"/g, '""')}"`,
            `"${String(r.reason || '').replace(/"/g, '""')}"`,
          ].join(',')
        ),
      ];
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `motobond-stock-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${rows.length} ledger rows to CSV.`);
    } catch (err) {
      toast.error(err.message || 'CSV export failed.');
    }
  };

  const columns = [
    {
      key: 'createdAt',
      label: 'Date & Time',
      render: (r) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {formatDateTime(r.createdAt)}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'Event',
      render: (r) => <TransactionTypeBadge type={r.type} />,
    },
    {
      key: 'product',
      label: 'Product',
      render: (r) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-slate-900">{r.product?.name || '—'}</p>
          <p className="font-mono text-xs text-slate-500">{r.product?.sku || ''}</p>
        </div>
      ),
    },
    {
      key: 'rollId',
      label: 'Roll ID',
      render: (r) => (
        <span className="whitespace-nowrap font-mono text-xs font-semibold text-slate-800">
          {r.rollId}
        </span>
      ),
    },
    {
      key: 'quantityMetres',
      label: 'Qty (m)',
      align: 'right',
      render: (r) => (
        <span
          className={`whitespace-nowrap font-semibold tabular-nums ${
            r.type === 'RECEIPT'
              ? 'text-emerald-700'
              : r.type === 'CUT' || r.type === 'DAMAGE'
              ? 'text-blue-700'
              : 'text-amber-700'
          }`}
        >
          {r.type === 'RECEIPT' ? '+' : r.type === 'CUT' || r.type === 'DAMAGE' ? '-' : '±'}
          {formatMetres(r.quantityMetres)}
        </span>
      ),
    },
    {
      key: 'beforeAfter',
      label: 'Before → After',
      render: (r) => (
        <span className="whitespace-nowrap text-xs tabular-nums text-slate-600">
          {r.lengthBefore} m → <strong className="text-slate-900">{r.lengthAfter} m</strong>
        </span>
      ),
    },
    {
      key: 'vendor',
      label: 'Vendor',
      render: (r) => <span className="text-xs text-slate-600">{r.vendor?.name || '—'}</span>,
    },
    {
      key: 'performedBy',
      label: 'Staff / Ref',
      render: (r) => (
        <div className="min-w-[140px]">
          <p className="text-xs font-medium text-slate-900">
            {r.performedBy}{' '}
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase text-slate-500">
              {r.portal}
            </span>
          </p>
          {(r.referenceNumber || r.reason) && (
            <p className="truncate text-[11px] text-slate-500 max-w-[200px]" title={r.reason}>
              {r.referenceNumber ? `${r.referenceNumber} · ` : ''}
              {r.reason}
            </p>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Stock Transaction Ledger
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Immutable audit trail of every roll receipt, shop-floor cut, damage write-off, and
            adjustment.
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card padding="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search Roll ID, SKU, staff, job ref..."
              aria-label="Search ledger"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by event type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Event Types</option>
            <option value="RECEIPT">Receipts</option>
            <option value="CUT">Cuts</option>
            <option value="ADJUSTMENT">Adjustments</option>
            <option value="DAMAGE">Damaged</option>
          </select>

          <input
            type="date"
            aria-label="From date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          />

          <input
            type="date"
            aria-label="To date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50/40">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-red-700">{error}</p>
            <Button variant="secondary" size="sm" onClick={fetchTransactions}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <TableSkeleton rows={8} cols={7} />
      ) : (
        <>
          <Table
            columns={columns}
            data={items}
            emptyTitle="No stock transactions found"
            emptyDescription="Adjust filters or date range to view historical movements."
          />
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={meta.limit}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
