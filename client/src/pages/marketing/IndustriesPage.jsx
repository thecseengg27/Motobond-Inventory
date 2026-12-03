import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { INDUSTRIES } from '../../data/marketingContent';

export default function IndustriesPage() {
  return (
    <>
      <SeoHead
        title="Automotive Industries Served"
        description="Motobond Industries supplies Tier 1 and Tier 2 OEM trim, branding, EV battery, wire harness, and commercial fleet assembly plants across India."
        path="/industries"
        enableAnalytics
      />
      <section className="bg-[#0A122A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Industries Served
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Trusted Across Tier 1 &amp; Tier 2 Automotive Supply Chains
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Every adhesive roll we distribute is matched to automotive OEM peel, shear, thermal,
            and low-VOC standards.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {INDUSTRIES.map((ind) => (
              <div
                key={ind.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8"
              >
                <h2 className="font-display text-2xl font-bold text-slate-900">{ind.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{ind.description}</p>
                <ul className="mt-5 space-y-2 text-sm text-slate-800">
                  {ind.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-[#0A122A] p-8 text-white sm:flex sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">
                Qualifying a new vehicle program or trim substrate?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Request sample rolls for 90° peel and static shear validation at your plant.
              </p>
            </div>
            <Link
              to="/contact"
              className="mt-4 inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 sm:mt-0"
            >
              Contact Applications Team <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
