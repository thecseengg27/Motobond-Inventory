import { Link } from 'react-router-dom';
import { Scissors, ShieldCheck, Truck, Layers, ArrowRight } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { CAPABILITIES } from '../../data/marketingContent';

export default function CapabilitiesPage() {
  const steps = [
    {
      icon: Layers,
      title: '1. Multi-Vendor Master Roll Sourcing',
      text: 'We procure bulk jumbo and log rolls from 12+ qualified polymer coaters, recording invoice cost per metre and batch provenance upon arrival.',
    },
    {
      icon: Scissors,
      title: '2. Precision Slitting & Cut-to-Length',
      text: 'Shop-floor operators cut exact work-order lengths from serialized shelf rolls. Leftover metres stay indexed on the exact Roll ID for zero scrap.',
    },
    {
      icon: ShieldCheck,
      title: '3. Incoming & Outgoing QC Controls',
      text: 'Physical damage inspection, shelf-life monitoring, and laser length verification keep defective material isolated from production shipments.',
    },
    {
      icon: Truck,
      title: '4. Rapid JIT OEM Dispatch',
      text: 'Automated low-stock alerts ensure safety buffers remain intact across 200+ SKUs for uninterrupted Tier 1 and Tier 2 assembly schedules.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Converting, Slitting & Supply Chain Capabilities"
        description="Discover Motobond Industries precision cut-to-length slitting, multi-vendor procurement, quality assurance, and roll-level traceability."
        path="/capabilities"
        enableAnalytics
      />
      <section className="bg-[#0A122A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            Converting &amp; Fulfillment
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Engineered Converting &amp; Roll Traceability
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Purpose-built warehousing and precision tape cutting infrastructure serving automotive
            branding, stickering, and structural bonding lines.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((c) => (
              <div key={c.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">{c.metric}</p>
                <h2 className="mt-2 font-display text-lg font-bold text-slate-900">{c.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{c.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {steps.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4 rounded-2xl border border-slate-200 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0A122A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#111C3A]"
            >
              Discuss Custom Slitting Requirements <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
