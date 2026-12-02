import { useState, useCallback, lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// New route added: accessories
import { motion, AnimatePresence } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import StoreLayout from "@/components/layout/StoreLayout";
import Preloader from "@/components/shared/Preloader";
import ErrorBoundary from "@/components/ErrorBoundary";
import { AskDialogHost } from "@/components/shared/AskDialog";

// ─── Store pages (statically imported for instant back/forward navigation) ──
import Home from "@/pages/Home";
import ProductListing from "@/pages/ProductListing";
import ProductDetail from "@/pages/ProductDetail";
import Checkout from "@/pages/Checkout";
import OrderSuccess from "@/pages/OrderSuccess";
import Wishlist from "@/pages/Wishlist";
import Account from "@/pages/Account";
import { OrdersList, OrderDetail } from "@/pages/Orders";
import { Login, Register } from "@/pages/Auth";
import Invoice from "@/pages/Invoice";
import AccessoriesPage from "@/pages/Accessories";
import NotFound from "@/pages/NotFound";

// ─── Admin pages (separate "admin" chunk — never loaded for storefront users)
const AdminLayout = lazy(() => import("@/pages/admin/AdminLayout"));
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));
const AdminRefunds = lazy(() => import("@/pages/admin/AdminRefunds"));
const AdminReturns = lazy(() => import("@/pages/admin/AdminReturns"));
const AdminInventory = lazy(() => import("@/pages/admin/AdminInventory"));
const AdminProducts = lazy(() => import("@/pages/admin/AdminProducts"));
const AdminCatalog = lazy(() => import("@/pages/admin/AdminCatalog"));
const AdminSizes = lazy(() => import("@/pages/admin/AdminSizes"));
const AdminCoupons = lazy(() => import("@/pages/admin/AdminCoupons"));
const AdminCustomers = lazy(() =>
  import("@/pages/admin/AdminMisc").then((m) => ({
    default: m.AdminCustomers,
  }))
);
const AdminSettings = lazy(() =>
  import("@/pages/admin/AdminMisc").then((m) => ({ default: m.AdminSettings }))
);
const AdminInvoiceTemplate = lazy(
  () => import("@/pages/admin/AdminInvoiceTemplate")
);
const AdminWhatsApp = lazy(() => import("@/pages/admin/AdminWhatsApp"));
const AdminCMS = lazy(() => import("@/pages/admin/AdminCMS"));
const AdminMegaMenu = lazy(() => import("@/pages/admin/AdminMegaMenu"));
const AdminLookbook = lazy(() => import("@/pages/admin/AdminLookbook"));
const AdminCommunity = lazy(() => import("@/pages/admin/AdminCommunity"));
const AdminInfluencerPicks = lazy(() => import("@/pages/admin/AdminInfluencerPicks"));

// ─── Query client with sensible cache defaults ───────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white">
      <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin mb-3" />
      <span className="text-[10px] tracking-[0.3em] font-ui text-black/40 uppercase">Loading Archive…</span>
    </div>
  );
}

function RouteErrorBoundary({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
}

const App = () => {
  // The loader plays on every full page load (refresh or first visit); in-app navigation never re-triggers it.
  const [loading, setLoading] = useState(true);

  const handlePreloaderComplete = useCallback(() => {
    setLoading(false);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-center" />
        <AskDialogHost />
        <AnimatePresence>
          {loading && <Preloader onComplete={handlePreloaderComplete} />}
        </AnimatePresence>
        <BrowserRouter>
          <RouteErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<StoreLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<ProductListing mode="all" />} />
                <Route
                  path="/category/:slug"
                  element={<ProductListing mode="category" />}
                />
                <Route
                  path="/brand/:slug"
                  element={<ProductListing mode="brand" />}
                />
                <Route
                  path="/search"
                  element={<ProductListing mode="search" />}
                />
                <Route path="/products/:slug" element={<ProductDetail />} />
                {/* The lookbook lives in the homepage Journal section now. */}
                <Route path="/lookbook" element={<Navigate to="/#lookbook" replace />} />
                <Route path="/accessories" element={<AccessoriesPage />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route
                  path="/order-success/:id"
                  element={<OrderSuccess />}
                />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/account" element={<Account />} />
                <Route path="/orders" element={<OrdersList />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>
              <Route path="/invoice/:id" element={<Invoice />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="refunds" element={<AdminRefunds />} />
                <Route path="returns" element={<AdminReturns />} />
                <Route path="inventory" element={<AdminInventory />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="catalog" element={<AdminCatalog />} />
                <Route path="sizes" element={<AdminSizes />} />
                <Route path="coupons" element={<AdminCoupons />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route
                  path="invoice-template"
                  element={<AdminInvoiceTemplate />}
                />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="whatsapp" element={<AdminWhatsApp />} />
                <Route path="cms" element={<AdminCMS />} />
                <Route path="mega-menu" element={<AdminMegaMenu />} />
                <Route path="lookbook" element={<AdminLookbook />} />
                <Route path="community" element={<AdminCommunity />} />
                <Route path="influencer-picks" element={<AdminInfluencerPicks />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </RouteErrorBoundary>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
