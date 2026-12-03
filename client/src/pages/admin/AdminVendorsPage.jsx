import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Power, RotateCcw, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { formatINR, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Textarea } from '../../components/ui/FormControls';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

const EMPTY_VENDOR = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  gstin: '',
  notes: '',
};

export default function AdminVendorsPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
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

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getVendors({
        search: debouncedSearch,
        status,
        page,
        limit: 25,
      });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 25, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load vendors.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page, toast]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_VENDOR);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name,
      contactPerson: row.contactPerson || '',
      email: row.email || '',
      phone: row.phone || '',
      address: row.address || '',
      gstin: row.gstin || '',
      notes: row.notes || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: 'Vendor name is required.' });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.updateVendor(editing._id, form);
        toast.success(`Updated ${form.name}`);
      } else {
        await api.createVendor(form);
        toast.success(`Added vendor ${form.name}`);
      }
      setModalOpen(false);
      fetchVendors();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message || 'Could not save vendor.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    if (!confirmTarget) return;
    setToggling(true);
    try {
      await api.toggleVendorStatus(confirmTarget._id, !confirmTarget.isActive);
      toast.success(confirmTarget.isActive ? 'Vendor deactivated.' : 'Vendor activated.');
      setConfirmTarget(null);
      fetchVendors();
    } catch (err) {
      toast.error(err.message || 'Failed to update vendor status.');
    } finally {
      setToggling(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Vendor',
      render: (r) => (
        <div className="min-w-[200px]">
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-500">
            {r.contactPerson || '—'} · {r.phone || r.email || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'gstin',
      label: 'GSTIN',
      render: (r) => <span className="font-mono text-xs text-slate-600">{r.gstin || '—'}</span>,
    },
    {
      key: 'purchaseCount',
      label: 'Orders',
      align: 'right',
      render: (r) => <span className="font-semibold tabular-nums">{r.purchaseCount}</span>,
    },
    {
      key: 'totalMetresSupplied',
      label: 'Total Supplied',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums">{formatMetres(r.totalMetresSupplied)}</span>
      ),
    },
    {
      key: 'totalSpend',
      label: 'Total Spend',
      align: 'right',
      render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.totalSpend)}</span>,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => (
        <Badge variant={r.isActive ? 'success' : 'neutral'}>
          {r.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(`/admin/vendors/${r._id}`)}
            aria-label={`View ${r.name}`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openEdit(r)}
            aria-label={`Edit ${r.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setConfirmTarget(r)}
            aria-label={r.isActive ? `Deactivate ${r.name}` : `Activate ${r.name}`}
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
          <h1 className="font-display text-2xl font-bold text-slate-900">Vendor Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track multi-vendor sourcing, GSTIN profiles, purchase volume, and per-vendor SKU
            history. Click a vendor to inspect supplies.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Vendor
        </Button>
      </div>

      <Card padding="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search vendor name, contact, email, GSTIN..."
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
            <option value="all">All Vendors</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (
        <>
          <Table
            columns={columns}
            data={items}
            onRowClick={(row) => navigate(`/admin/vendors/${row._id}`)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Vendor: ${editing.name}` : 'Add New Vendor'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Vendor Company Name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
            <Input
              label="Primary Contact Person"
              value={form.contactPerson}
              onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))}
              error={errors.contactPerson}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              error={errors.email}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              error={errors.phone}
            />
            <Input
              label="GSTIN (Optional)"
              placeholder="27AAACB4821M1Z5"
              value={form.gstin}
              onChange={(e) => setForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))}
              error={errors.gstin}
            />
          </div>
          <Input
            label="Plant / Warehouse Address"
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            error={errors.address}
          />
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Vendor' : 'Create Vendor'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleToggle}
        loading={toggling}
        variant={confirmTarget?.isActive ? 'danger' : 'primary'}
        confirmLabel={confirmTarget?.isActive ? 'Deactivate' : 'Activate'}
        title={confirmTarget?.isActive ? 'Deactivate Vendor?' : 'Activate Vendor?'}
        message={
          confirmTarget?.isActive
            ? `Deactivating "${confirmTarget?.name}" removes them from new stock receipts while keeping all past purchase records intact.`
            : `Reactivating "${confirmTarget?.name}" allows receiving new stock from them.`
        }
      />
    </div>
  );
}
