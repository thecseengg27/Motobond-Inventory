import { useSearchParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import EnquiryForm from '../../components/marketing/EnquiryForm';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const defaultProduct = searchParams.get('product') || '';

  return (
    <>
      <SeoHead
        title="Contact Motobond Industries | Request Bulk Tape Quote"
        description="Contact Motobond Industries in Chakan, Pune for automotive adhesive tape samples, bulk quotes, and custom cut-to-length slitting."
        path="/contact"
        enableAnalytics
      />
      <section className="bg-[#0A122A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">Get in Touch</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Request a Quote or Sample Roll
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Speak directly with our Pune automotive adhesive supply desk for pricing, custom slit
            widths, and recurring OEM schedules.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Motobond Industries HQ
              </h2>
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Manufacturing &amp; Warehouse</p>
                    <p>Plot B-14, Chakan Industrial Area Phase II, Taluka Khed, Pune 410501</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Sales Desk</p>
                    <p>+91 20 6712 8900</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <p>sales@motobondindustries.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <p className="font-semibold text-slate-900">Dispatch Hours</p>
                    <p>Monday – Saturday, 08:30 AM – 06:30 PM IST</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Stylized Plant Location Card (Zero external iframe/tracking overhead) */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0A122A] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Chakan MIDC Corridor · Pune
              </p>
              <p className="mt-1 text-sm text-slate-300">
                18.7606° N, 73.8636° E · Direct NH-60 Freight Access
              </p>
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-xs text-slate-300">
                Serving OEM hubs across Chakan, Pimpri-Chinchwad, Sriperumbudur, Hosur, Manesar,
                and Sanand with scheduled 48-hour industrial logistics.
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <h2 className="mb-5 font-display text-xl font-bold text-slate-900">
              Send Your Requirements
            </h2>
            <EnquiryForm defaultProduct={defaultProduct} />
          </div>
        </div>
      </section>
    </>
  );
}
