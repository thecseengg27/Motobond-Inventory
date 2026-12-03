import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  Boxes,
  PackagePlus,
  Scissors,
  History,
  Layers,
  Building2,
  Disc,
  MessageSquare,
  Globe,
  UserCog,
  Menu,
  X,
} from 'lucide-react';
import MotobondLogo from './MotobondLogo';
import SeoHead from '../seo/SeoHead';
import { api } from '../../services/api';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badges, setBadges] = useState({ lowStockCount: 0, newEnquiriesCount: 0 });

  const refreshBadges = useCallback(async () => {
    try {
      const res = await api.getDashboardSummary();
      setBadges({
        lowStockCount: res.data?.lowStockCount || 0,
        newEnquiriesCount: res.data?.newEnquiriesCount || 0,
      });
    } catch {
      // Non-blocking badge refresh
    }
  }, []);

  useEffect(() => {
    refreshBadges();
    const handler = () => refreshBadges();
    window.addEventListener('motobond:inventory-updated', handler);
    return () => window.removeEventListener('motobond:inventory-updated', handler);
  }, [refreshBadges]);

  const sections = [
    {
      heading: 'Overview',
      items: [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
        {
          to: '/admin/low-stock',
          label: 'Low-Stock Alerts',
          icon: AlertTriangle,
          badge: badges.lowStockCount > 0 ? badges.lowStockCount : null,
          badgeTone: 'danger',
        },
      ],
    },
    {
      heading: 'Shop-Floor Operations',
      items: [
        { to: '/admin/inventory', label: 'Inventory View', icon: Boxes },
        { to: '/admin/receive', label: 'Add Stock', icon: PackagePlus },
        { to: '/admin/cut', label: 'Cut Tape', icon: Scissors },
        { to: '/admin/history', label: 'Stock History', icon: History },
      ],
    },
    {
      heading: 'Master Catalog & CRM',
      items: [
        { to: '/admin/products', label: 'Products', icon: Layers },
        { to: '/admin/vendors', label: 'Vendors', icon: Building2 },
        { to: '/admin/rolls', label: 'Rolls & Adjustments', icon: Disc },
        {
          to: '/admin/enquiries',
          label: 'Enquiries',
          icon: MessageSquare,
          badge: badges.newEnquiriesCount > 0 ? badges.newEnquiriesCount : null,
          badgeTone: 'info',
        },
      ],
    },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0A122A] text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <MotobondLogo dark />
          </Link>
          <span className="mt-2 inline-block rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            Admin Portal
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mb-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Admin Navigation">
        {sections.map((section) => (
          <div key={section.heading}>
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {section.heading}
            </p>
            <div className="mt-2 space-y-1">
              {section.items.map(({ to, label, icon: Icon, end, badge, badgeTone }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </span>
                  {badge !== null && badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        badgeTone === 'danger'
                          ? 'bg-red-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-1.5 border-t border-slate-800 p-3">
        <Link
          to="/employee"
          onClick={() => setSidebarOpen(false)}
          className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 text-sm text-slate-300 hover:bg-white/8 hover:text-white"
        >
          <UserCog className="h-4 w-4 text-blue-400" />
          Employee Portal
        </Link>
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 text-sm text-slate-300 hover:bg-white/8 hover:text-white"
        >
          <Globe className="h-4 w-4 text-emerald-400" />
          Back to Website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <SeoHead
        title="Admin Portal | Motobond Industries"
        description="Motobond Industries administration dashboard, catalog, vendor, roll, and enquiry management."
        path="/admin"
        noindex
      />

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <div className="h-full w-72 shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-sm font-bold text-slate-900">
              Motobond Admin
            </span>
          </div>
          {badges.lowStockCount > 0 && (
            <Link
              to="/admin/low-stock"
              className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {badges.lowStockCount} Low Stock
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ refreshBadges, badges }} />
        </main>
      </div>
    </div>
  );
}
