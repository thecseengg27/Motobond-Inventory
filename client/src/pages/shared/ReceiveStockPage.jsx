import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, PackagePlus, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { formatINR, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/FormControls';
import SearchSelect from '../../components/ui/SearchSelect';
import { useToast } from '../../components/ui/Toast';

export default function ReceiveStockPage({ portal = 'employee' }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [form, setForm] = useState({
    productId: searchParams.get('productId') || '',
    vendorId: '',
    rollsReceived: '1',
    lengthPerRoll: '',
    purchasePricePerMetre: '',
    invoiceNumber: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    performedBy: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [receiptResult, setReceiptResult] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getProducts({ status: 'active', limit: 250 }),
      api.getVendors({ status: 'active', limit: 200 }),
    ])
      .then(([prodRes, vendRes]) => {
        const list = prodRes.data || [];
        setProducts(list);
        setVendors(vendRes.data || []);

        const initialId = searchParams.get('productId');
        if (initialId) {
          const found = list.find((p) => p._id === initialId);
          if (found) {
            setForm((prev) => ({
              ...prev,
              productId: found._id,
              lengthPerRoll: String(found.standardRollLength),
              purchasePricePerMetre: String(found.purchasePrice),
            }));
          }
        }
      })
      .catch((err) => toast.error(err.message || 'Failed to load products or vendors.'))
      .finally(() => setLoadingOptions(false));
  }, [searchParams, toast]);

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: p._id,
        label: `${p.sku} — ${p.name}`,
        sublabel: `${p.category} · ${p.width} mm · Std roll ${p.standardRollLength} m · In stock: ${p.totalAvailableLength} m`,
        raw: p,
      })),
    [products]
  );

  const vendorOptions = useMemo(
    () =>
      vendors.map((v) => ({
        value: v._id,
        label: v.name,
        sublabel: `${v.contactPerson || 'Sales'} · ${v.phone || v.email || ''}`,
      })),
    [vendors]
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === form.productId) || null,
    [products, form.productId]
  );

  const computedTotalLength =
    (Number(form.rollsReceived) || 0) * (Number(form.lengthPerRoll) || 0);
  const computedTotalCost = computedTotalLength * (Number(form.purchasePricePerMetre) || 0);

  const handleProductChange = (productId) => {
    const prod = products.find((p) => p._id === productId);
    setForm((prev) => ({
      ...prev,
      productId,
      lengthPerRoll: prod ? String(prod.standardRollLength) : prev.lengthPerRoll,
      purchasePricePerMetre: prod ? String(prod.purchasePrice) : prev.purchasePricePerMetre,
    }));
    setErrors((prev) => ({ ...prev, productId: undefined }));
  };

  const validateClient = () => {
    const next = {};
    if (!form.productId) next.productId = 'Please select a tape product.';
    if (!form.vendorId) next.vendorId = 'Please select a vendor.';
    const rolls = Number(form.rollsReceived);
    if (!Number.isInteger(rolls) || rolls < 1 || rolls > 500) {
      next.rollsReceived = 'Enter a whole number of rolls between 1 and 500.';
    }
    const len = Number(form.lengthPerRoll);
    if (!len || len <= 0) next.lengthPerRoll = 'Length per roll (m) must be positive.';
    const price = Number(form.purchasePricePerMetre);
    if (form.purchasePricePerMetre === '' || Number.isNaN(price) || price < 0) {
      next.purchasePricePerMetre = 'Purchase price (INR/m) cannot be negative.';
    }
    if (!form.invoiceNumber.trim()) next.invoiceNumber = 'Invoice number is required.';
    if (form.purchaseDate) {
      const d = new Date(form.purchaseDate);
      if (d.getTime() > Date.now() + 86400000) {
        next.purchaseDate = 'Purchase date cannot be in the future.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    setReceiptResult(null);
    try {
      const res = await api.receiveStock({
        productId: form.productId,
        vendorId: form.vendorId,
        rollsReceived: Number(form.rollsReceived),
        lengthPerRoll: Number(form.lengthPerRoll),
        purchasePricePerMetre: Number(form.purchasePricePerMetre),
        invoiceNumber: form.invoiceNumber.trim(),
        purchaseDate: form.purchaseDate,
        performedBy: form.performedBy.trim() || (portal === 'admin' ? 'Admin' : 'Warehouse Staff'),
        notes: form.notes.trim(),
        portal,
      });

      setReceiptResult(res.data);
      toast.success(res.message);
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));

      // Reset invoice & notes for next batch while keeping quick context
      setForm((prev) => ({
        ...prev,
        rollsReceived: '1',
        invoiceNumber: '',
        notes: '',
      }));
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message || 'Failed to record stock receipt.');
    } finally {
      setSubmitting(false);
    }
  };

  const basePortal = portal === 'admin' ? '/admin' : '/employee';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Receive Stock (Add New Rolls)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generates unique serialized Roll IDs, creates a Purchase record, and logs RECEIPT
            transactions immediately.
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate(basePortal)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Inventory
        </Button>
      </div>

      {receiptResult && (
        <Card className="border-emerald-200 bg-emerald-50/60">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-emerald-950">
                Stock Receipt Recorded ({receiptResult.rolls.length} roll
                {receiptResult.rolls.length === 1 ? '' : 's'})
              </h2>
              <p className="mt-0.5 text-sm text-emerald-800">
                Invoice <strong>{receiptResult.purchase.invoiceNumber}</strong> · Total Added:{' '}
                <strong>{formatMetres(receiptResult.purchase.totalLength)}</strong> · Total Cost:{' '}
                <strong>{formatINR(receiptResult.purchase.totalCost)}</strong>
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {receiptResult.generatedRollIds.map((rid) => (
                  <span
                    key={rid}
                    className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-emerald-900"
                  >
                    {rid}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid gap-5 md:grid-cols-2">
            <SearchSelect
              label="Tape Product (Active SKUs)"
              required
              disabled={loadingOptions}
              options={productOptions}
              value={form.productId}
              onChange={handleProductChange}
              placeholder={loadingOptions ? 'Loading products...' : 'Search by SKU or product name...'}
              error={errors.productId}
            />

            <SearchSelect
              label="Supplier / Vendor"
              required
              disabled={loadingOptions}
              options={vendorOptions}
              value={form.vendorId}
              onChange={(val) => {
                setForm((prev) => ({ ...prev, vendorId: val }));
                setErrors((prev) => ({ ...prev, vendorId: undefined }));
              }}
              placeholder={loadingOptions ? 'Loading vendors...' : 'Select vendor...'}
              error={errors.vendorId}
            />
          </div>

          {selectedProduct && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">{selectedProduct.name}</span> · Spec:{' '}
              {selectedProduct.width} mm width × {selectedProduct.thickness} µm thickness · Standard
              roll: <strong>{selectedProduct.standardRollLength} m</strong> · Current stock:{' '}
              <strong>
                {selectedProduct.availableRolls} rolls ({formatMetres(selectedProduct.totalAvailableLength)})
              </strong>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Rolls Received"
              required
              type="number"
              min="1"
              max="500"
              step="1"
              value={form.rollsReceived}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, rollsReceived: e.target.value }));
                setErrors((prev) => ({ ...prev, rollsReceived: undefined }));
              }}
              unit="rolls"
              error={errors.rollsReceived}
            />

            <Input
              label="Length per Roll"
              required
              type="number"
              min="0.1"
              step="0.01"
              value={form.lengthPerRoll}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, lengthPerRoll: e.target.value }));
                setErrors((prev) => ({ ...prev, lengthPerRoll: undefined }));
              }}
              unit="metres"
              error={errors.lengthPerRoll}
            />

            <Input
              label="Purchase Price (INR / m)"
              required
              type="number"
              min="0"
              step="0.01"
              value={form.purchasePricePerMetre}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, purchasePricePerMetre: e.target.value }));
                setErrors((prev) => ({ ...prev, purchasePricePerMetre: undefined }));
              }}
              unit="INR/m"
              error={errors.purchasePricePerMetre}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Vendor Invoice Number"
              required
              placeholder="e.g. INV-2026-8812"
              value={form.invoiceNumber}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, invoiceNumber: e.target.value }));
                setErrors((prev) => ({ ...prev, invoiceNumber: undefined }));
              }}
              error={errors.invoiceNumber}
            />

            <Input
              label="Purchase Date"
              required
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={form.purchaseDate}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, purchaseDate: e.target.value }));
                setErrors((prev) => ({ ...prev, purchaseDate: undefined }));
              }}
              error={errors.purchaseDate}
            />

            <Input
              label="Received By (Staff Name)"
              placeholder="e.g. Priya Nair"
              value={form.performedBy}
              onChange={(e) => setForm((prev) => ({ ...prev, performedBy: e.target.value }))}
            />
          </div>

          <Textarea
            label="Notes (Optional)"
            placeholder="Batch condition, pallet bay location, or QC remarks..."
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          />

          {/* Live Calculation Bar */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500">Total Metres to Add</p>
                <p className="text-xl font-bold text-slate-900">
                  {formatMetres(computedTotalLength)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Batch Cost</p>
                <p className="text-xl font-bold text-blue-700">{formatINR(computedTotalCost)}</p>
              </div>
            </div>
            <Button type="submit" loading={submitting} size="lg">
              <PackagePlus className="h-4 w-4" />
              Confirm Stock Receipt
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
