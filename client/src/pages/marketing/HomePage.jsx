import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Scissors,
  Layers,
  CheckCircle2,
  Building2,
  Gauge,
} from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { TAPE_CATEGORIES, INDUSTRIES, CAPABILITIES } from '../../data/marketingContent';
import EnquiryForm from '../../components/marketing/EnquiryForm';

export default function HomePage() {
  return (
    <>
      <SeoHead
        title="Motobond Industries | Automotive Adhesive Tape Solutions for Tier 1 & Tier 2 OEMs"
        description="Motobond Industries supplies 200+ OEM-grade automotive adhesive tapes with precision cut-to-length slitting and roll-level traceability for Tier 1 and Tier 2 suppliers."
        path="/"
        enableAnalytics
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#060B19] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(37,99,235,0.28),transparent_52%),radial-gradient(circle_at_18%_85%,rgba(245,158,11,0.14),transparent_48%)]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-18 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-200">
              <ShieldCheck className="h-4 w-4 text-amber-400" aria-hidden="true" />
              TIER 1 &amp; TIER 2 AUTOMOTIVE ADHESIVE SUPPLY PARTNER
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Precision Bonding Systems for{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Modern Automotive Assembly
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Motobond Industries maintains 200+ industrial adhesive tape SKUs across 14 polymer
              families—slit, cut to exact job-order metres, and tracked roll-by-roll for India’s
              leading automotive branding and component plants.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/products"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
              >
                Explore 200+ Tape SKUs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-600 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Request Technical Quote
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-800/90 pt-7 sm:max-w-lg">
              <div>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">215+</p>
                <p className="text-xs text-slate-400">Active Tape SKUs</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">14</p>
                <p className="text-xs text-slate-400">Adhesive Families</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-amber-400 sm:text-3xl">
                  100%
                </p>
                <p className="text-xs text-slate-400">Roll-ID Traceability</p>
              </div>
            </div>
          </div>

          {/* Crisp Inline Vector Industrial Illustration (Zero network latency -> Instant LCP) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-700/70 bg-gradient-to-br from-[#0F1B3D] to-[#080E23] p-6 shadow-2xl">
              <svg
                viewBox="0 0 460 360"
                width="460"
                height="360"
                className="h-auto w-full"
                role="img"
                aria-label="Motobond Industries precision adhesive tape roll and cut-to-length schematic"
              >
                <defs>
                  <linearGradient id="rollFace" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                  <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#60A5FA" />
                  </linearGradient>
                </defs>
                {/* Blueprint Grid */}
                <g stroke="#1E293B" strokeWidth="1">
                  <path d="M20 60H440M20 120H440M20 180H440M20 240H440M20 300H440" />
                  <path d="M70 20V340M150 20V340M230 20V340M310 20V340M390 20V340" />
                </g>
                {/* Tape Ribbon Cut Line */}
                <path
                  d="M175 262 L390 262 L418 286 L175 286 Z"
                  fill="url(#ribbon)"
                  opacity="0.92"
                />
                <line
                  x1="340"
                  y1="240"
                  x2="340"
                  y2="306"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                {/* Primary Adhesive Roll */}
                <circle cx="175" cy="175" r="110" fill="url(#rollFace)" stroke="#60A5FA" strokeWidth="3" />
                <circle cx="175" cy="175" r="88" fill="none" stroke="#1E40AF" strokeWidth="14" opacity="0.55" />
                <circle cx="175" cy="175" r="64" fill="none" stroke="#2563EB" strokeWidth="10" opacity="0.55" />
                <circle cx="175" cy="175" r="42" fill="#060B19" stroke="#F59E0B" strokeWidth="5" />
                <text
                  x="175"
                  y="179"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  76mm CORE
                </text>
                {/* Telemetry Callout */}
                <rect x="275" y="42" width="160" height="72" rx="10" fill="#0A122A" stroke="#334155" />
                <text x="291" y="66" fill="#94A3B8" fontSize="11" fontWeight="600">
                  SERIALIZED ROLL
                </text>
                <text x="291" y="88" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="monospace">
                  MB-VHB0042-2612
                </text>
                <text x="291" y="104" fill="#34D399" fontSize="11" fontWeight="600">
                  65.0 m / 100.0 m AVAIL
                </text>
                <rect x="285" y="196" width="142" height="36" rx="8" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.2" />
                <text x="356" y="218" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
                  PRECISION CUT: 35.0 m
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Band */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-shadow hover:shadow-sm"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  {cap.metric}
                </p>
                <h2 className="mt-2 font-display text-lg font-bold text-slate-900">{cap.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Categories Grid */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Engineered Tape Portfolio
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Adhesive Solutions Across Every Vehicle Zone
              </h2>
              <p className="mt-3 text-base text-slate-600">
                From high-structural VHB acrylics to flame-retardant EV polyimide films, browse our
                12 core industrial tape categories.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0A122A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#111C3A]"
            >
              Browse Full Live Catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TAPE_CATEGORIES.slice(0, 9).map((cat) => (
              <article
                key={cat.code}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                      {cat.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{cat.thicknessRange}</span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{cat.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{cat.summary}</p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Typical OEM Uses
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {cat.applications.map((app) => (
                      <li key={app} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Industries & Cut-to-Length Workflow */}
      <section className="bg-[#0A122A] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Built for Tier 1 &amp; Tier 2 Plants
              </p>
              <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                Every Roll Cut, Measured &amp; Returned to Shelf with Zero Waste
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Unlike generic distributors that only ship master cartons, Motobond Industries
                operates an automated roll-level inventory workflow—allowing automotive sticker and
                branding lines to order exact linear metres while preserving full cost and vendor
                provenance.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/industries"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-slate-100"
                >
                  Industries Served
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/capabilities"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Converting Capabilities
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {INDUSTRIES.map((ind) => (
                <div
                  key={ind.title}
                  className="rounded-2xl border border-slate-700/80 bg-white/5 p-6 backdrop-blur-xs"
                >
                  <h3 className="font-display text-base font-bold text-white">{ind.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{ind.description}</p>
                  <ul className="mt-4 space-y-1.5 text-xs text-blue-200">
                    {ind.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Direct Operational Portals & Contact Section */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                Request Samples or Bulk Pricing
              </p>
              <h2 className="font-display text-3xl font-extrabold text-slate-900">
                Partner with Motobond Industries
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Need tensile/peel data sheets, custom roll widths, or recurring JIT supply for your
                assembly line? Submit your requirements and our Pune technical desk will respond
                within 24 hours.
              </p>

              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-5 w-5 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Chakan Converting Facility</p>
                    <p className="text-xs text-slate-600">
                      Plot B-14, Chakan Industrial Area Phase II, Pune 410501
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Scissors className="mt-0.5 h-5 w-5 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Internal Shop-Floor Access</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <Link
                        to="/employee"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        Open Employee Portal
                      </Link>
                      <Link
                        to="/admin"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        Open Admin Portal
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 h-5 w-5 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Rapid Sample Dispatch</p>
                    <p className="text-xs text-slate-600">
                      48-hour sample roll courier to Pune, Chennai, NCR, Bengaluru &amp; Sanand hubs.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Gauge className="mt-0.5 h-5 w-5 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Batch QC &amp; Traceability</p>
                    <p className="text-xs text-slate-600">
                      Every outgoing slit roll includes SKU, batch invoice, and measured linear metre verification.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <h3 className="mb-5 font-display text-xl font-bold text-slate-900">
                Send a Technical or Bulk Quote Enquiry
              </h3>
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
