import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Power, RotateCcw } from 'lucide-react';
import { api } from '../../services/api';
import { formatINR, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import Badge, { StockStateBadge } from '../../components/ui/Badge';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Textarea } from '../../components/ui/FormControls';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  brand: 'Motobond Pro',
  width: '',
  thickness: '',
  standardRollLength: '50',
  purchasePrice: '',
  sellingPrice: '',
  minStockLevel: '100',
  description: '',
};

export default function AdminProductsPage() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [categories, setCategories] = useState([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadCategories = useCallback(() => {
    api.getCategories(true).then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({
        search: debouncedSearch,
        category,
        status: statusFilter,
        page,
        limit: 20,
      });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 20, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, statusFilter, page, toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name,
      sku: row.sku,
      category: row.category,
      brand: row.brand,
      width: String(row.width),
      thickness: String(row.thickness),
      standardRollLength: String(row.standardRollLength),
      purchasePrice: String(row.purchasePrice),
      sellingPrice: String(row.sellingPrice),
      minStockLevel: String(row.minStockLevel),
      description: row.description || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateClient = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = 'Name is required.';
    if (!form.sku.trim() || !/^[A-Za-z0-9-_]+$/.test(form.sku.trim())) {
      next.sku = 'Valid alphanumeric/hyphen SKU is required.';
    }
    if (!form.category.trim()) next.category = 'Category is required.';
    if (!form.brand.trim()) next.brand = 'Brand is required.';
    if (!(Number(form.width) > 0)) next.width = 'Width (mm) must be positive.';
    if (!(Number(form.thickness) > 0)) next.thickness = 'Thickness (µm) must be positive.';
    if (!(Number(form.standardRollLength) > 0)) {
      next.standardRollLength = 'Standard roll length (m) must be positive.';
    }
    if (form.purchasePrice === '' || Number(form.purchasePrice) < 0) {
      next.purchasePrice = 'Purchase price cannot be negative.';
    }
    if (form.sellingPrice === '' || Number(form.sellingPrice) < 0) {
      next.sellingPrice = 'Selling price cannot be negative.';
    }
    if (form.minStockLevel === '' || Number(form.minStockLevel) < 0) {
      next.minStockLevel = 'Minimum stock level cannot be negative.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateClient()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        category: form.category.trim(),
        brand: form.brand.trim(),
        width: Number(form.width),
        thickness: Number(form.thickness),
        standardRollLength: Number(form.standardRollLength),
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        minStockLevel: Number(form.minStockLevel),
        description: form.description.trim(),
      };
      if (editing) {
        await api.updateProduct(editing._id, payload);
        toast.success(`Updated ${payload.sku}`);
      } else {
        await api.createProduct(payload);
        toast.success(`Created product ${payload.sku}`);
      }
      setModalOpen(false);
      fetchProducts();
      loadCategories();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmTarget) return;
    setToggling(true);
    try {
      const nextState = !confirmTarget.isActive;
      await api.toggleProductStatus(confirmTarget._id, nextState);
      toast.success(nextState ? 'Product reactivated.' : 'Product deactivated.');
      setConfirmTarget(null);
      fetchProducts();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to update product status.');
    } finally {
      setToggling(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Product',
      render: (r) => (
        <div className="min-w-[200px]">
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-500">
            {r.brand} · {r.width} mm × {r.thickness} µm · Std {r.standardRollLength} m
          </p>
        </div>
      ),
    },
    {
      key: 'sku',
      label: 'SKU',
      render: (r) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
          {r.sku}
        </span>
      ),
    },
    { key: 'category', label: 'Category' },
    {
      key: 'pricing',
      label: 'Buy / Sell (INR/m)',
      align: 'right',
      render: (r) => (
        <div className="whitespace-nowrap text-right text-xs">
          <p className="font-semibold text-slate-900">Sell: {formatINR(r.sellingPrice)}</p>
          <p className="text-slate-500">Buy: {formatINR(r.purchasePrice)}</p>
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock (m)',
      align: 'right',
      render: (r) => (
        <div className="text-right">
          <p className="font-semibold text-slate-900">{formatMetres(r.totalAvailableLength)}</p>
          <p className="text-[11px] text-slate-500">
            {r.availableRolls} rolls · Min {r.minStockLevel} m
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'State',
      render: (r) => (
        <div className="flex flex-col gap-1">
          <StockStateBadge stockState={r.stockState} />
          {!r.isActive && <Badge variant="neutral">Inactive</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)} aria-label={`Edit ${r.sku}`}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant={r.isActive ? 'ghost' : 'secondary'}
            onClick={() => setConfirmTarget(r)}
            aria-label={r.isActive ? `Deactivate ${r.sku}` : `Reactivate ${r.sku}`}
          >
            {r.isActive ? (
              <Power className="h-3.5 w-3.5 text-red-600" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Product Catalog</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage {meta.total} tape SKUs, specifications (mm / µm), INR/m pricing, and minimum
            thresholds (m).
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Tape Product
        </Button>
      </div>

      <Card padding="p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, SKU, or brand..."
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">Active &amp; Inactive</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Product (${editing.sku})` : 'Add New Tape Product'}
        subtitle="All lengths in metres (m), widths in mm, thickness in microns (µm), pricing in INR/m."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
            <Input
              label="SKU (Unique)"
              required
              placeholder="e.g. MB-VHB-0301"
              value={form.sku}
              onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
              error={errors.sku}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Category / Tape Type"
              required
              placeholder="e.g. VHB Acrylic"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              error={errors.category}
            />
            <Input
              label="Brand / Manufacturer"
              required
              value={form.brand}
              onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              error={errors.brand}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Width"
              required
              type="number"
              min="1"
              unit="mm"
              value={form.width}
              onChange={(e) => setForm((p) => ({ ...p, width: e.target.value }))}
              error={errors.width}
            />
            <Input
              label="Thickness"
              required
              type="number"
              min="1"
              unit="µm"
              value={form.thickness}
              onChange={(e) => setForm((p) => ({ ...p, thickness: e.target.value }))}
              error={errors.thickness}
            />
            <Input
              label="Standard Roll Length"
              required
              type="number"
              min="0.1"
              step="0.1"
              unit="m"
              value={form.standardRollLength}
              onChange={(e) => setForm((p) => ({ ...p, standardRollLength: e.target.value }))}
              error={errors.standardRollLength}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Purchase Price"
              required
              type="number"
              min="0"
              step="0.01"
              unit="INR/m"
              value={form.purchasePrice}
              onChange={(e) => setForm((p) => ({ ...p, purchasePrice: e.target.value }))}
              error={errors.purchasePrice}
            />
            <Input
              label="Selling Price"
              required
              type="number"
              min="0"
              step="0.01"
              unit="INR/m"
              value={form.sellingPrice}
              onChange={(e) => setForm((p) => ({ ...p, sellingPrice: e.target.value }))}
              error={errors.sellingPrice}
            />
            <Input
              label="Min Stock Level"
              required
              type="number"
              min="0"
              step="1"
              unit="m"
              value={form.minStockLevel}
              onChange={(e) => setForm((p) => ({ ...p, minStockLevel: e.target.value }))}
              error={errors.minStockLevel}
            />
          </div>

          <Textarea
            label="Application Notes (Optional)"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleToggleStatus}
        loading={toggling}
        variant={confirmTarget?.isActive ? 'danger' : 'primary'}
        confirmLabel={confirmTarget?.isActive ? 'Deactivate' : 'Reactivate'}
        title={confirmTarget?.isActive ? 'Deactivate Product?' : 'Reactivate Product?'}
        message={
          confirmTarget?.isActive
            ? `Deactivating ${confirmTarget?.sku} hides it from Add Stock and Cut Tape dropdowns while preserving full historical ledger records.`
            : `Reactivating ${confirmTarget?.sku} makes it available again for stock receipts and cutting.`
        }
      />
    </div>
  );
}
