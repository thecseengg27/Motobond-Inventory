import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { ToastProvider } from './components/ui/Toast';
import MarketingLayout from './components/layout/MarketingLayout';

// Eagerly load HomePage for fastest initial LCP; lazy-split subpages and internal portals
import HomePage from './pages/marketing/HomePage';

const ProductsPage = lazy(() => import('./pages/marketing/ProductsPage'));
const IndustriesPage = lazy(() => import('./pages/marketing/IndustriesPage'));
const CapabilitiesPage = lazy(() => import('./pages/marketing/CapabilitiesPage'));
const AboutPage = lazy(() => import('./pages/marketing/AboutPage'));
const ContactPage = lazy(() => import('./pages/marketing/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const EmployeeLayout = lazy(() => import('./components/layout/EmployeeLayout'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));

const InventoryViewPage = lazy(() => import('./pages/shared/InventoryViewPage'));
const ReceiveStockPage = lazy(() => import('./pages/shared/ReceiveStockPage'));
const CutStockPage = lazy(() => import('./pages/shared/CutStockPage'));
const StockHistoryPage = lazy(() => import('./pages/shared/StockHistoryPage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminVendorsPage = lazy(() => import('./pages/admin/AdminVendorsPage'));
const AdminVendorDetailPage = lazy(() => import('./pages/admin/AdminVendorDetailPage'));
const AdminLowStockPage = lazy(() => import('./pages/admin/AdminLowStockPage'));
const AdminRollsPage = lazy(() => import('./pages/admin/AdminRollsPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-8">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
        Loading Motobond Industries...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              {/* Public Marketing Website */}
              <Route element={<MarketingLayout />}>
                <Route index element={<HomePage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="industries" element={<IndustriesPage />} />
                <Route path="capabilities" element={<CapabilitiesPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="contact" element={<ContactPage />} />
              </Route>

              {/* Employee Portal (No login) */}
              <Route path="employee" element={<EmployeeLayout />}>
                <Route index element={<InventoryViewPage portal="employee" />} />
                <Route path="receive" element={<ReceiveStockPage portal="employee" />} />
                <Route path="cut" element={<CutStockPage portal="employee" />} />
                <Route path="history" element={<StockHistoryPage />} />
              </Route>

              {/* Admin Portal (No login) */}
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="low-stock" element={<AdminLowStockPage />} />
                <Route path="inventory" element={<InventoryViewPage portal="admin" />} />
                <Route path="receive" element={<ReceiveStockPage portal="admin" />} />
                <Route path="cut" element={<CutStockPage portal="admin" />} />
                <Route path="history" element={<StockHistoryPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="vendors" element={<AdminVendorsPage />} />
                <Route path="vendors/:id" element={<AdminVendorDetailPage />} />
                <Route path="rolls" element={<AdminRollsPage />} />
                <Route path="enquiries" element={<AdminEnquiriesPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}
