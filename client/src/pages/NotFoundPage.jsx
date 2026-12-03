import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <SeoHead
        title="Page Not Found (404)"
        description="The requested Motobond Industries page could not be found."
        path="/404"
        noindex
      />
      <p className="font-mono text-sm font-bold uppercase tracking-widest text-blue-600">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold text-slate-900 sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        The page you requested does not exist on Motobond Industries. Return to the homepage or
        jump directly into a portal.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0A122A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#111C3A]"
        >
          <Home className="h-4 w-4" />
          Back to Website
        </Link>
        <Link
          to="/employee"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Employee Portal
        </Link>
        <Link
          to="/admin"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
        >
          Admin Portal
        </Link>
      </div>
    </div>
  );
}
