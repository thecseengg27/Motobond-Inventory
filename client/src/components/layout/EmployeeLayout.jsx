import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Boxes,
  PackagePlus,
  Scissors,
  History,
  Globe,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import MotobondLogo from './MotobondLogo';
import SeoHead from '../seo/SeoHead';

const NAV_ITEMS = [
  { to: '/employee', label: 'Inventory', icon: Boxes, end: true },
  { to: '/employee/receive', label: 'Add Stock', icon: PackagePlus },
  { to: '/employee/cut', label: 'Cut Tape', icon: Scissors },
  { to: '/employee/history', label: 'Stock History', icon: History },
];

export default function EmployeeLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SeoHead
        title="Employee Portal | Motobond Industries"
        description="Motobond Industries shop-floor inventory, roll cutting, and stock receipt portal."
        path="/employee"
        noindex
      />

      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#0A122A] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/employee" className="flex items-center gap-3">
              <MotobondLogo dark />
            </Link>
            <span className="hidden rounded-full border border-blue-400/30 bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-200 sm:inline-block">
              Employee Portal
            </span>
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Employee Portal Navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              Admin Portal
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-white/5 px-3 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5 text-blue-300" />
              <span className="hidden sm:inline">Website</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="flex h-full w-72 flex-col bg-[#0A122A] p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <MotobondLogo dark />
                <span className="mt-2 inline-block rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-200">
                  Employee Portal
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex flex-1 flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 text-sm font-medium ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="space-y-2 border-t border-slate-800 pt-4">
              <Link
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg bg-slate-900 px-3.5 text-sm text-slate-200"
              >
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                Switch to Admin Portal
              </Link>
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg bg-white/5 px-3.5 text-sm text-slate-200"
              >
                <Globe className="h-4 w-4 text-blue-300" />
                Return to Website
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
