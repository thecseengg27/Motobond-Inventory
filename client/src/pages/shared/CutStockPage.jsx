import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Scissors, ArrowLeft, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { formatDate, formatMetres } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/FormControls';
import SearchSelect from '../../components/ui/SearchSelect';
import ProgressBar from '../../components/ui/ProgressBar';
import { useToast } from '../../components/ui/Toast';

export default function CutStockPage({ portal = 'employee' }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState(searchParams.get('productId') || '');
  const [rolls, setRolls] = useState([]);
  const [loadingRolls, setLoadingRolls] = useState(false);

  const [selectedRollId, setSelectedRollId] = useState(searchParams.get('rollId') || '');
  const [cutLength, setCutLength] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [performedBy, setPerformedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getProducts({ status: 'active', limit: 250 })
      .then((res) => setProducts(res.data || []))
      .catch((err) => toast.error(err.message || 'Failed to load products.'));
  }, [toast]);

  const loadProductRolls = useCallback(
    async (pid, preferredRollId = '') => {
      if (!pid) {
        setRolls([]);
        setSelectedRollId('');
        return;
      }
      setLoadingRolls(true);
      try {
        const res = await api.getProductRolls(pid, 'available');
        const list = res.data || [];
        setRolls(list);
        if (preferredRollId && list.some((r) => r.rollId === preferredRollId)) {
          setSelectedRollId(preferredRollId);
        } else if (list.length > 0 && !list.some((r) => r.rollId === selectedRollId)) {
          setSelectedRollId(list[0].rollId);
        } else if (list.length === 0) {
          setSelectedRollId('');
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load rolls for product.');
      } finally {
        setLoadingRolls(false);
      }
    },
    [selectedRollId, toast]
  );

  useEffect(() => {
    if (productId) {
      loadProductRolls(productId, searchParams.get('rollId') || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: p._id,
        label: `${p.sku} — ${p.name}`,
        sublabel: `${p.availableRolls} rolls available (${formatMetres(p.totalAvailableLength)}) · ${p.width} mm`,
      })),
    [products]
  );

  const selectedRoll = useMemo(
    () => rolls.find((r) => r.rollId === selectedRollId) || null,
    [rolls, selectedRollId]
  );

  const numericCut = Number(cutLength);
  const isOverCut =
    selectedRoll && !Number.isNaN(numericCut) && numericCut > selectedRoll.remainingLength;
  const remainingAfterCut =
    selectedRoll && !Number.isNaN(numericCut) && numericCut > 0
      ? Math.max(0, Math.round((selectedRoll.remainingLength - numericCut) * 100) / 100)
      : null;

  const validateClient = () => {
    const next = {};
    if (!productId) next.productId = 'Select a tape product first.';
    if (!selectedRoll) next.rollId = 'Select an available roll.';
    if (!cutLength || Number.isNaN(numericCut) || numericCut <= 0) {
      next.cutLength = 'Cut length must be greater than 0 m.';
    } else if (selectedRoll && numericCut > selectedRoll.remainingLength) {
      next.cutLength = `Cannot exceed remaining roll length (${selectedRoll.remainingLength} m).`;
    }
    if (!performedBy.trim()) {
      next.performedBy = 'Employee / operator name is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const res = await api.cutStock({
        productId,
        rollId: selectedRoll.rollId,
        cutLength: numericCut,
        referenceNumber: referenceNumber.trim(),
        notes: notes.trim(),
        performedBy: performedBy.trim(),
        portal,
      });

      toast.success(res.message, 'Cut Recorded');
      setCutLength('');
      setReferenceNumber('');
      setNotes('');
      setErrors({});
      await loadProductRolls(productId, res.data.roll.status === 'available' ? res.data.roll.rollId : '');
      // Refresh product list counts too
      const prodRes = await api.getProducts({ status: 'active', limit: 250 });
      setProducts(prodRes.data || []);
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      toast.error(err.message || 'Could not complete cut.');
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
            Cut Tape from Physical Roll
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a product and an available roll. The remaining tape length returns to shelf
            inventory automatically.
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate(basePortal)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Inventory
        </Button>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <SearchSelect
            label="1. Select Tape Product"
            required
            options={productOptions}
            value={productId}
            onChange={(val) => {
              setProductId(val);
              setSelectedRollId('');
              setErrors((prev) => ({ ...prev, productId: undefined }));
            }}
            placeholder="Search by SKU or product name..."
            error={errors.productId}
          />

          {/* Step 2: Physical Roll Picker */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              2. Select Available Roll <span className="text-red-600">*</span>
            </label>
            {!productId ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
                Select a tape product above to view its available rolls on the shelf.
              </div>
            ) : loadingRolls ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : rolls.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                <span>
                  No available rolls in stock for this product. Please receive new stock first.
                </span>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {rolls.map((roll) => {
                  const active = roll.rollId === selectedRollId;
                  return (
                    <button
                      key={roll._id}
                      type="button"
                      onClick={() => {
                        setSelectedRollId(roll.rollId);
                        setErrors((prev) => ({ ...prev, rollId: undefined }));
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        active
                          ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {roll.rollId}
                        </span>
                        <span className="text-sm font-bold text-blue-700">
                          {formatMetres(roll.remainingLength)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {roll.vendor?.name || 'Vendor'} · Rec. {formatDate(roll.receivedAt)}
                      </p>
                      <div className="mt-2.5">
                        <ProgressBar value={roll.remainingLength} max={roll.originalLength} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {errors.rollId && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.rollId}</p>}
          </div>

          {/* Step 3: Cut Length & Live Calculation */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="3. Cut Length (Metres)"
              required
              type="number"
              min="0.01"
              step="0.01"
              disabled={!selectedRoll}
              placeholder={selectedRoll ? `Max ${selectedRoll.remainingLength} m` : 'Select a roll'}
              value={cutLength}
              onChange={(e) => {
                setCutLength(e.target.value);
                setErrors((prev) => ({ ...prev, cutLength: undefined }));
              }}
              unit="metres"
              error={
                errors.cutLength ||
                (isOverCut
                  ? `Cut length exceeds roll availability (${selectedRoll.remainingLength} m).`
                  : '')
              }
            />

            <Input
              label="Employee / Operator Name"
              required
              placeholder="e.g. Rajesh Kulkarni"
              value={performedBy}
              onChange={(e) => {
                setPerformedBy(e.target.value);
                setErrors((prev) => ({ ...prev, performedBy: undefined }));
              }}
              error={errors.performedBy}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Job / Work Order Reference (Optional)"
              placeholder="e.g. WO-2612-104"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
            <Textarea
              label="Cut Notes (Optional)"
              rows={1}
              placeholder="Line number or OEM badge assembly note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Live Remaining Preview */}
          {selectedRoll && (
            <div
              className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                isOverCut
                  ? 'border-red-200 bg-red-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Live Roll Projection ({selectedRoll.rollId})
                </p>
                <p className="text-sm text-slate-700">
                  Current: <strong>{formatMetres(selectedRoll.remainingLength)}</strong>
                  {remainingAfterCut !== null && !isOverCut && (
                    <>
                      {' '}
                      → After Cut:{' '}
                      <strong
                        className={
                          remainingAfterCut === 0 ? 'text-amber-700' : 'text-emerald-700'
                        }
                      >
                        {formatMetres(remainingAfterCut)}
                      </strong>
                      {remainingAfterCut === 0 && ' (Roll will become DEPLETED)'}
                    </>
                  )}
                </p>
              </div>
              <Button type="submit" loading={submitting} disabled={!selectedRoll || isOverCut} size="lg">
                <Scissors className="h-4 w-4" />
                Record Cut
              </Button>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}
