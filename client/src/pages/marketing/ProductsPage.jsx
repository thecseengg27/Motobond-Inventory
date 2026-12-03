import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { TAPE_CATEGORIES } from '../../data/marketingContent';
import { api } from '../../services/api';
import { formatINR } from '../../utils/formatters';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .getProducts({
          search: search.trim(),
          category: selectedCat,
          status: 'active',
          limit: 12,
        })
        .then((res) => setProducts(res.data || []))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(t);
  }, [search, selectedCat]);

  return (
    <>
      <SeoHead
        title="Automotive Adhesive Tape Catalog (200+ SKUs)"
        description="Browse Motobond Industries automotive adhesive tapes across VHB acrylic, double-sided foam, masking, Kapton polyimide, reflective, vinyl branding, and harness tapes."
        path="/products"
        enableAnalytics
      />

      <section className="bg-[#0A122A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            Product Portfolio
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Automotive Tape Categories &amp; Live SKU Catalog
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Over 200 industrial tape grades stocked in bulk rolls and precision-cut to linear
            metres for Tier 1 and Tier 2 assembly lines.
          </p>
        </div>
      </section>

      {/* Live SKU Search backed by MongoDB */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Search Live Stocked SKUs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Filter our active MongoDB catalog by tape family, SKU, or specification.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU or tape name..."
                  aria-label="Search catalog SKUs"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 pl-10 pr-4 text-sm sm:w-64"
                />
              </div>
              <select
                aria-label="Filter catalog category"
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">All Categories</option>
                {TAPE_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
              ))
            ) : products.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No matching SKUs found. Try another keyword or category.
              </div>
            ) : (
              products.map((p) => (
                <div
                  key={p._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                        {p.sku}
                      </span>
                      <span className="text-xs font-medium text-blue-700">{p.category}</span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-slate-900">{p.name}</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {p.brand} · {p.width} mm × {p.thickness} µm · Std {p.standardRollLength} m
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3">
                    <span className="text-sm font-bold text-slate-900">
                      {formatINR(p.sellingPrice)} / m
                    </span>
                    <Link
                      to={`/contact?product=${encodeURIComponent(p.category)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                    >
                      Request Quote <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Complete 12 Category Matrix */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            All Adhesive Tape Families
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TAPE_CATEGORIES.map((cat) => (
              <div key={cat.code} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-700">{cat.code}</span>
                  <span className="text-xs text-slate-500">{cat.tempRange}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">{cat.name}</h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Thickness: {cat.thicknessRange}
                </p>
                <p className="mt-2 text-sm text-slate-600">{cat.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
