import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileNav } from '@/components/layout/MobileNav';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Home } from '@/pages/Home';
import { Shop } from '@/pages/Shop';
import { CategoryPage } from '@/pages/CategoryPage';
import { ProductDetail } from '@/pages/ProductDetail';
import { TrackOrder } from '@/pages/TrackOrder';
import { Checkout } from '@/pages/Checkout';
import { CartPage } from '@/pages/CartPage';
import { OrderSuccess } from '@/pages/OrderSuccess';
import { About } from '@/pages/About';
import { Contact } from '@/pages/Contact';
import { Policies } from '@/pages/Policies';
import { NotFound } from '@/pages/NotFound';
import { Login } from '@/pages/Login';
import { Signup } from '@/pages/Signup';
import { ForgotPassword } from '@/pages/ForgotPassword';
import { ResetPassword } from '@/pages/ResetPassword';
import { Account } from '@/pages/Account';
import { CustomerOrders } from '@/pages/CustomerOrders';
import { CustomerOrderDetail } from '@/pages/CustomerOrderDetail';
import { CustomerReviews } from '@/pages/CustomerReviews';
import { CustomerGuard } from '@/components/auth/CustomerGuard';
import { CustomerAuthProvider } from '@/context/CustomerAuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import { DeliveryReviewPromptModal } from '@/components/reviews/DeliveryReviewPromptModal';
import { useCartStore } from '@/store/cart';

// Code-split admin bundle so it does not weigh down storefront mobile 4G users
const AdminGuard = React.lazy(() =>
  import('@/admin/components/AdminGuard').then((m) => ({ default: m.AdminGuard }))
);
const AdminLayout = React.lazy(() =>
  import('@/admin/components/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLogin = React.lazy(() =>
  import('@/admin/pages/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminDashboard = React.lazy(() =>
  import('@/admin/pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AdminProducts = React.lazy(() =>
  import('@/admin/pages/AdminProducts').then((m) => ({ default: m.AdminProducts }))
);
const AdminProductForm = React.lazy(() =>
  import('@/admin/pages/AdminProductForm').then((m) => ({ default: m.AdminProductForm }))
);
const AdminCategories = React.lazy(() =>
  import('@/admin/pages/AdminCategories').then((m) => ({ default: m.AdminCategories }))
);
const AdminEverydayNeeds = React.lazy(() =>
  import('@/admin/pages/AdminEverydayNeeds').then((m) => ({ default: m.AdminEverydayNeeds }))
);
const AdminReviews = React.lazy(() =>
  import('@/admin/pages/AdminReviews').then((m) => ({ default: m.AdminReviews }))
);
const AdminOrders = React.lazy(() =>
  import('@/admin/pages/AdminOrders').then((m) => ({ default: m.AdminOrders }))
);
const AdminSettings = React.lazy(() =>
  import('@/admin/pages/AdminSettings').then((m) => ({ default: m.AdminSettings }))
);

const AdminLoadingFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-cream">
    <div className="flex flex-col items-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-none bg-forest/20 p-2">
        <div className="h-full w-full rounded-full bg-forest" />
      </div>
      <span className="font-heading text-sm font-semibold text-cocoa">Loading Admin Portal...</span>
    </div>
  </div>
);

// Scroll to top helper on route transitions
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Main layout controller (separates storefront layout from admin layout)
const AppContent: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isCheckoutRoute = location.pathname.startsWith('/checkout');

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const isCartOpen = useCartStore((state) => state.isDrawerOpen);
  const openCart = useCartStore((state) => state.openDrawer);
  const closeCart = useCartStore((state) => state.closeDrawer);

  return (
    <div className="flex min-h-screen flex-col bg-cream font-body text-cocoa antialiased selection:bg-peach selection:text-cocoa">
      {/* Storefront Header Shell (hidden on admin routes) */}
      {!isAdminRoute && (
        <Header
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          onOpenCart={openCart}
        />
      )}

      {/* Main Content Area */}
      <main className={`flex-1 ${!isAdminRoute && location.pathname !== '/' ? 'pb-14 md:pb-20' : ''}`}>
        <Routes>
          {/* Storefront Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success/:orderNumber" element={<OrderSuccess />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/delivery" element={<Policies section="delivery" />} />
          <Route path="/returns" element={<Policies section="delivery" />} />
          <Route path="/privacy" element={<Policies section="privacy" />} />
          <Route path="/privacy-policy" element={<Policies section="privacy" />} />
          <Route path="/terms" element={<Policies section="terms" />} />
          <Route path="/terms-of-service" element={<Policies section="terms" />} />

          {/* Helpful Storefront Route Aliases */}
          <Route path="/products" element={<Navigate to="/shop" replace />} />
          <Route path="/categories" element={<Navigate to="/shop" replace />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route path="/orders" element={<Navigate to="/account/orders" replace />} />
          <Route path="/reviews" element={<Navigate to="/account/reviews" replace />} />

          {/* Customer Authentication & Account */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<CustomerGuard />}>
            <Route path="/account" element={<Account />} />
            <Route path="/account/orders" element={<CustomerOrders />} />
            <Route path="/account/orders/:orderNumber" element={<CustomerOrderDetail />} />
            <Route path="/account/reviews" element={<CustomerReviews />} />
          </Route>

          {/* Admin Authentication */}
          <Route
            path="/admin/login"
            element={
              <React.Suspense fallback={<AdminLoadingFallback />}>
                <AdminLogin />
              </React.Suspense>
            }
          />

          {/* Protected Admin Portal Routes */}
          <Route
            path="/admin"
            element={
              <React.Suspense fallback={<AdminLoadingFallback />}>
                <AdminGuard />
              </React.Suspense>
            }
          >
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<AdminProductForm />} />
              <Route path="products/:id/edit" element={<AdminProductForm />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="everyday-needs" element={<AdminEverydayNeeds />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<NotFound isAdmin />} />
            </Route>
          </Route>

          {/* Dedicated 404 & Catch-All Route */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Storefront Footer Shell (hidden on admin routes) */}
      {!isAdminRoute && <Footer />}

      {/* Mobile Sticky Bottom Tab Bar (hidden on md+ and admin/checkout) */}
      {!isAdminRoute && !isCheckoutRoute && <MobileBottomNav onOpenCart={openCart} />}

      {/* Mobile Navigation Drawer */}
      {!isAdminRoute && (
        <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      )}

      {/* Slide-over Cart Drawer */}
      {!isAdminRoute && <CartDrawer isOpen={isCartOpen} onClose={closeCart} />}

      {/* Floating WhatsApp Quick Action Button */}
      {!isAdminRoute && <FloatingWhatsApp />}

      {/* Global Post-Delivery Review Popup for Authenticated Customers */}
      {!isAdminRoute && !isCheckoutRoute && <DeliveryReviewPromptModal />}

      {/* Offline Network Notification */}
      <OfflineBanner />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
        <ToastProvider>
          <CustomerAuthProvider>
            <AppContent />
          </CustomerAuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default App;
