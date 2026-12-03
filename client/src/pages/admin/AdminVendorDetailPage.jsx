import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { formatDate, formatINR, formatMetres, formatNumber } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function AdminVendorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [purchaseMeta, setPurchaseMeta] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getVendor(id),
      api.getVendorProducts(id),
      api.getVendorPurchases(id, { page, limit: 15 }),
    ])
      .then(([vRes, prodRes, purRes]) => {
        setVendor(vRes.data);
        setProducts(prodRes.data || []);
        setPurchases(purRes.data || []);
        setPurchaseMeta(purRes.meta || { total: 0, page: 1, limit: 15, totalPages: 1 });
      })
      .catch((err) => toast.error(err.message || 'Failed to load vendor details.'))
      .finally(() => setLoading(false));
  }, [id, page, toast]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!vendor) {
    return (
      <Card>
        <p className="text-sm text-slate-600">Vendor not found.</p>
        <Button className="mt-4" variant="secondary" onClick={() => navigate('/admin/vendors')}>
          Back to Vendors
        </Button>
      </Card>
    );
  }

  const productCols = [
    {
      key: 'name',
      label: 'Tape Product',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="font-mono text-xs text-slate-500">
            {r.sku} · {r.category}
          </p>
        </div>
      ),
    },
    {
      key: 'totalRolls',
      label: 'Rolls Bought',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatNumber(r.totalRolls)}</span>,
    },
    {
      key: 'totalMetres',
      label: 'Total Metres',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatMetres(r.totalMetres)}</span>,
    },
    {
      key: 'avgUnitPrice',
      label: 'Avg Price/m',
      align: 'right',
      render: (r) => formatINR(r.avgUnitPrice),
    },
    {
      key: 'totalCost',
      label: 'Total Spend',
      align: 'right',
      render: (r) => <span className="font-semibold text-slate-900">{formatINR(r.totalCost)}</span>,
    },
    {
      key: 'lastPurchaseDate',
      label: 'Last Purchase',
      render: (r) => formatDate(r.lastPurchaseDate),
    },
  ];

  const purchaseCols = [
    {
      key: 'purchaseDate',
      label: 'Date',
      render: (r) => formatDate(r.purchaseDate),
    },
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      render: (r) => <span className="font-mono text-xs font-semibold">{r.invoiceNumber}</span>,
    },
    {
      key: 'product',
      label: 'Product',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.product?.name || '—'}</p>
          <p className="font-mono text-xs text-slate-500">{r.product?.sku}</p>
        </div>
      ),
    },
    {
      key: 'rollsReceived',
      label: 'Rolls × Length',
      render: (r) => `${r.rollsReceived} × ${r.lengthPerRoll} m`,
    },
    {
      key: 'totalLength',
      label: 'Total (m)',
      align: 'right',
      render: (r) => formatMetres(r.totalLength),
    },
    {
      key: 'totalCost',
      label: 'Total Cost',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatINR(r.totalCost)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="secondary" onClick={() => navigate('/admin/vendors')}>
          <ArrowLeft className="h-4 w-4" />
          All Vendors
        </Button>
      </div>

      <Card>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-blue-600" />
              <h1 className="font-display text-2xl font-bold text-slate-900">{vendor.name}</h1>
              <Badge variant={vendor.isActive ? 'success' : 'neutral'}>
                {vendor.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {vendor.contactPerson && <span>Contact: <strong>{vendor.contactPerson}</strong></span>}
              {vendor.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" /> {vendor.phone}
                </span>
              )}
              {vendor.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" /> {vendor.email}
                </span>
              )}
              {vendor.gstin && (
                <span className="font-mono text-xs font-semibold text-slate-700">
                  GSTIN: {vendor.gstin}
                </span>
              )}
            </div>
            {vendor.address && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> {vendor.address}
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Purchase Batches" value={formatNumber(vendor.purchaseCount)} />
        <StatCard label="Total Rolls Supplied" value={formatNumber(vendor.totalRollsSupplied)} />
        <StatCard label="Total Metres" value={formatMetres(vendor.totalMetresSupplied)} />
        <StatCard label="Total Procurement Spend" value={formatINR(vendor.totalSpend)} tone="navy" />
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Products Purchased from {vendor.name}
        </h2>
        <Table
          columns={productCols}
          data={products}
          keyField="productId"
          emptyTitle="No products purchased from this vendor yet"
        />
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">Purchase History</h2>
        <Table
          columns={purchaseCols}
          data={purchases}
          emptyTitle="No purchase invoices recorded yet"
        />
        <Pagination
          page={purchaseMeta.page}
          totalPages={purchaseMeta.totalPages}
          total={purchaseMeta.total}
          limit={purchaseMeta.limit}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
