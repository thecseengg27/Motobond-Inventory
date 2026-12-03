import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Mail, Phone, MapPin } from 'lucide-react';
import MotobondLogo from './MotobondLogo';

const NAV_LINKS = [
  { to: '/products', label: 'Products' },
  { to: '/industries', label: 'Industries' },
  { to: '/capabilities', label: 'Capabilities' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function MarketingLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Motobond Industries Home" className="shrink-0">
            <MotobondLogo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/employee"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              Employee Portal
            </Link>
            <Link
              to="/admin"
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              Admin Portal
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0A122A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#111C3A]"
            >
              Request Quote
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-6 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium ${
                      isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Link
                to="/employee"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800"
              >
                Employee Portal
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800"
              >
                Admin Portal
              </Link>
            </div>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white"
            >
              Request Bulk Quote
            </Link>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Rich Enterprise Footer */}
      <footer className="border-t border-slate-800 bg-[#060B19] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <MotobondLogo dark />
              <p className="text-sm leading-relaxed text-slate-400">
                Precision-engineered automotive adhesive tape converting, bulk distribution, and
                roll-level inventory traceability for Tier 1 and Tier 2 OEM manufacturing plants.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  ISO 9001:2015
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  IATF-Aligned
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Solutions</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    Tape Catalog (200+ SKUs)
                  </Link>
                </li>
                <li>
                  <Link to="/industries" className="hover:text-white transition-colors">
                    Industries Served
                  </Link>
                </li>
                <li>
                  <Link to="/capabilities" className="hover:text-white transition-colors">
                    Slitting &amp; Cut-to-Length
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Motobond Industries
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Internal Operations
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/employee" className="hover:text-white transition-colors">
                    Employee Portal (Shop Floor)
                  </Link>
                </li>
                <li>
                  <Link to="/employee/cut" className="hover:text-white transition-colors">
                    Tape Cutting Terminal
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Admin Portal (Operations)
                  </Link>
                </li>
                <li>
                  <Link to="/admin/low-stock" className="hover:text-white transition-colors">
                    Low-Stock Alerts
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Headquarters &amp; Plant
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <span>Plot B-14, Chakan Industrial Area Phase II, Pune, Maharashtra 410501</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <a href="tel:+912067128900" className="hover:text-white">
                    +91 20 6712 8900
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <a href="mailto:sales@motobondindustries.in" className="hover:text-white">
                    sales@motobondindustries.in
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/contact" className="hover:text-slate-300">
                Supplier Quality Policy
              </Link>
              <Link to="/sitemap.xml" className="hover:text-slate-300">
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
