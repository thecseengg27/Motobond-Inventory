import { Link } from 'react-router-dom';
import { Award, Factory, Users, ArrowRight } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';

export default function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Motobond Industries"
        description="Learn about Motobond Industries, our Chakan Pune automotive tape distribution center, multi-vendor supply network, and quality engineering ethos."
        path="/about"
        enableAnalytics
      />
      <section className="bg-[#0A122A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
            About Motobond Industries
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Built for Zero-Defect Automotive Adhesive Supply
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Headquartered in Pune’s Chakan automotive corridor, Motobond Industries bridges global
            adhesive manufacturers with fast-moving Tier 1 and Tier 2 assembly lines.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-6">
              <Factory className="h-8 w-8 text-blue-600" />
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Chakan Converting Hub
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Climate-controlled roll storage preserving tack and liner release across 200+
                specialty adhesive tape SKUs.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6">
              <Award className="h-8 w-8 text-blue-600" />
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Serialized Roll Ledger
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every incoming roll receives an individual ID and immutable transaction history from
                procurement through final shop-floor cut.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6">
              <Users className="h-8 w-8 text-blue-600" />
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Engineering-Led Support
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Dedicated applications specialists assisting OEM branding and trim teams with surface
                energy matching and cycle-time optimization.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-8">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Looking for our internal operations portals?
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Motobond staff can access shop-floor roll tracking or admin analytics directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/employee"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                Employee Portal
              </Link>
              <Link
                to="/admin"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Admin Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
