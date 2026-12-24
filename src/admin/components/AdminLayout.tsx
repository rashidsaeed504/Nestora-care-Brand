import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Smartphone,
  Monitor,
  ShoppingBag,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { useAdminAuth } from '@/admin/lib/useAdminAuth';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/admin/products', label: 'Products', icon: Package },
    { path: '/admin/categories', label: 'Mobile Categories', icon: Smartphone },
    { path: '/admin/everyday-needs', label: 'PC Everyday Needs', icon: Monitor },
    { path: '/admin/reviews', label: 'Reviews', icon: Star },
    { path: '/admin/settings', label: 'Store Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-cream text-cocoa">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col justify-between bg-sand p-6 lg:flex">
        <div>
          {/* Brand Wordmark & Admin Tag */}
          <div className="mb-8 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <img
                src={brand.logo.src}
                alt={brand.logo.alt}
                width={brand.logo.width}
                height={brand.logo.height}
                className="h-8 w-auto"
              />
            </Link>
            <span className="rounded-pill bg-forest px-2.5 py-0.5 text-[10px] font-bold text-cream">
              Admin
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/admin'
                  ? location.pathname === '/admin'
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
                    isActive ? 'bg-forest text-cream' : 'text-cocoa hover:bg-peach-light'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer in Sidebar */}
        <div className="space-y-3 border-none pt-6">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl bg-cream/70 px-4 py-2.5 text-xs font-semibold text-cocoa transition-colors hover:bg-cream"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5 text-forest" />
          </Link>

          <div className="rounded-2xl bg-peach-light/60 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-forest">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Access</span>
            </div>
            <p className="mt-1 truncate text-cocoa/75">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-2xl bg-cream px-4 py-2.5 text-xs font-bold text-cocoa transition-colors hover:text-[#B33A3A]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content View */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header Bar */}
        <header className="flex items-center justify-between bg-sand px-4 py-3.5 lg:hidden">
          <div className="flex items-center gap-2">
            <img src={brand.logo.src} alt={brand.name} className="h-7 w-auto" />
            <span className="rounded-pill bg-forest px-2 py-0.5 text-[10px] font-bold text-cream">
              Admin
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl bg-cream p-2 text-cocoa"
            aria-label="Toggle admin navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="space-y-2 border-none bg-sand p-4 lg:hidden">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(item.path);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold ${
                      isActive ? 'bg-forest text-cream' : 'text-cocoa hover:bg-peach-light'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-between pt-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-bold text-forest hover:underline"
              >
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 items-center px-3 text-xs font-bold text-[#B33A3A]"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
