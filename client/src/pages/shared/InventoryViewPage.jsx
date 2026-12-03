import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Scissors, PackagePlus, Layers, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { formatDate, formatINR, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import { StockStateBadge, RollStatusBadge } from '../../components/ui/Badge';
import { Drawer } from '../../components/ui/Modal';
import ProgressBar from '../../components/ui/ProgressBar';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function InventoryViewPage({ portal = 'employee' }) {
  const navigate = useNavigate();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [brand, setBrand] = useState('all');
  const [stockState, setStockState] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Drawer detail state
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getBrands()])
      .then(([catRes, brandRes]) => {
        setCategories(catRes.data || []);
        setBrands(brandRes.data || []);
      })
      .catch(() => {});
  }, []);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProducts({
        search: debouncedSearch,
        category,
        brand,
        stockState,
        status: 'active',
        sortBy,
        sortOrder,
        page,
        limit: 20,
      });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 20, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load inventory.');
      toast.error(err.message || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, brand, stockState, sortBy, sortOrder, page, toast]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const openDetail = async (productId) => {
    setSelectedId(productId);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await api.getProduct(productId);
      setDetail(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load roll details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const basePortal = portal === 'admin' ? '/admin' : '/employee';

  const columns = [
    {
      key: 'name',
      label: 'Product',
      sortable: true,
      sortKey: 'name',
      render: (row) => (
        <div className="min-w-[200px]">
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.brand}</p>
        </div>
      ),
    },
    {
      key: 'sku',
      label: 'SKU',
      sortable: true,
      sortKey: 'sku',
      render: (row) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
          {row.sku}
        </span>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      sortKey: 'category',
    },
    {
      key: 'specs',
      label: 'Width / Thickness',
      render: (row) => (
        <span className="whitespace-nowrap text-xs font-medium text-slate-700">
          {row.width} mm · {row.thickness} µm
        </span>
      ),
    },
    {
      key: 'availableRolls',
      label: 'Avail. Rolls',
      sortable: true,
      sortKey: 'availableRolls',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums text-slate-900">{row.availableRolls}</span>
      ),
    },
    {
      key: 'totalAvailableLength',
      label: 'Total Length (m)',
      sortable: true,
      sortKey: 'totalAvailableLength',
      align: 'right',
      render: (row) => (
        <div className="text-right">
          <span className="font-semibold tabular-nums text-slate-900">
            {formatMetres(row.totalAvailableLength)}
          </span>
          <p className="text-[11px] text-slate-400">Min: {row.minStockLevel} m</p>
        </div>
      ),
    },
    {
      key: 'stockState',
      label: 'Status',
      render: (row) => <StockStateBadge stockState={row.stockState} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Tape Roll Inventory</h1>
          <p className="mt-1 text-sm text-slate-600">
            Live availability across {meta.total} active automotive tape SKUs. Click any row to
            inspect individual physical rolls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => navigate(`${basePortal}/receive`)}>
            <PackagePlus className="h-4 w-4" />
            Add Stock
          </Button>
          <Button onClick={() => navigate(`${basePortal}/cut`)}>
            <Scissors className="h-4 w-4" />
            Cut Tape
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card padding="p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by tape name, SKU, or brand..."
              aria-label="Search products"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by brand"
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by stock state"
            value={stockState}
            onChange={(e) => {
              setStockState(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Stock States</option>
            <option value="in_stock">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </Card>

      {/* Error State */}
      {error && (
        <Card className="border-red-200 bg-red-50/40">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <Button variant="secondary" size="sm" onClick={fetchInventory}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block">
            <Table
              columns={columns}
              data={items}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onRowClick={(row) => openDetail(row._id)}
              emptyTitle="No matching tape products"
              emptyDescription="Clear filters or try a different SKU or product keyword."
            />
          </div>

          {/* Mobile Card Layout (< 768px) */}
          <div className="space-y-3 md:hidden">
            {items.length === 0 ? (
              <Card className="text-center">
                <p className="text-sm font-semibold text-slate-800">No matching tape products</p>
                <p className="mt-1 text-xs text-slate-500">Try clearing your search or filters.</p>
              </Card>
            ) : (
              items.map((row) => (
                <button
                  key={row._id}
                  type="button"
                  onClick={() => openDetail(row._id)}
                  className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-colors active:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {row.sku}
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">{row.name}</h3>
                      <p className="text-xs text-slate-500">
                        {row.category} · {row.width} mm · {row.thickness} µm
                      </p>
                    </div>
                    <StockStateBadge stockState={row.stockState} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <span className="text-slate-600">
                      Rolls: <strong className="text-slate-900">{row.availableRolls}</strong>
                    </span>
                    <span className="text-slate-600">
                      Available:{' '}
                      <strong className="text-slate-900">
                        {formatMetres(row.totalAvailableLength)}
                      </strong>
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={meta.limit}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Product & Physical Roll Drawer */}
      <Drawer
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detail ? detail.name : 'Loading product...'}
        subtitle={
          detail
            ? `${detail.sku} · ${detail.category} · ${detail.width} mm × ${detail.thickness} µm`
            : ''
        }
      >
        {detailLoading ? (
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : detail ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Avail. Rolls</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{detail.availableRolls}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Avail. Length</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatMetres(detail.totalAvailableLength)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Min Stock</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{detail.minStockLevel} m</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Sell Price/m</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatINR(detail.sellingPrice)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-slate-500" />
                <span className="text-sm font-semibold text-slate-800">
                  Physical Rolls ({detail.rolls?.length || 0} total)
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`${basePortal}/receive?productId=${detail._id}`)}
                >
                  <PackagePlus className="h-3.5 w-3.5" />
                  Receive Rolls
                </Button>
                {detail.availableRolls > 0 && (
                  <Button
                    size="sm"
                    onClick={() => navigate(`${basePortal}/cut?productId=${detail._id}`)}
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    Cut Roll
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {(!detail.rolls || detail.rolls.length === 0) ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No rolls have been received for this SKU yet.
                </div>
              ) : (
                detail.rolls.map((roll) => (
                  <div
                    key={roll._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {roll.rollId}
                        </span>
                        <p className="text-xs text-slate-500">
                          Vendor: {roll.vendor?.name || '—'} · Received {formatDate(roll.receivedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <RollStatusBadge status={roll.status} />
                        {roll.status === 'available' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              navigate(
                                `${basePortal}/cut?productId=${detail._id}&rollId=${encodeURIComponent(
                                  roll.rollId
                                )}`
                              )
                            }
                          >
                            Cut
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-xs text-slate-600">
                        <span>
                          Remaining:{' '}
                          <strong className="text-slate-900">
                            {formatMetres(roll.remainingLength)}
                          </strong>
                        </span>
                        <span>Original: {formatMetres(roll.originalLength)}</span>
                      </div>
                      <ProgressBar value={roll.remainingLength} max={roll.originalLength} />
                      {roll.damageNote && (
                        <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                          Damage note: {roll.damageNote}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
