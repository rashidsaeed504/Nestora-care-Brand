import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  Truck,
  User,
  LogOut,
  Search,
  Home,
  ShoppingBag,
  Package,
  Star,
  Store,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { useCartStore } from '@/store/cart';

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, activeOrdersCount, pendingReviewsCount, signOut } = useCustomerAuth();
  const itemCount = useCartStore((state) => state.getItemCount());
  const openCart = useCartStore((state) => state.openDrawer);
  const [searchQuery, setSearchQuery] = useState('');

  // Lock body scroll when mobile nav is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    onClose();
    setSearchQuery('');
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop: Soft cocoa overlay */}
      <div
        className="fixed inset-0 bg-cocoa/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer content: Floating layer with subtle shadow */}
      <div className="relative z-10 flex h-full w-full max-w-xs flex-col justify-between overflow-y-auto bg-cream p-6 shadow-floating">
        <div>
          {/* Header row */}
          <div className="flex items-center justify-between pb-5">
            <img
              src={brand.logo.src}
              alt={brand.logo.alt}
              width={brand.logo.width}
              height={brand.logo.height}
              className="h-9 w-auto"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-2xl bg-sand text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="mb-5">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-cocoa/50">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search essentials..."
                aria-label="Search essentials"
                className="w-full rounded-pill bg-sand py-3 pl-10 pr-4 text-sm font-medium text-cocoa placeholder:text-cocoa/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              />
            </div>
          </form>

          {/* Navigation Links: Home, Shop All, Track Order, Cart, Sign In / Account */}
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-2">
            <Link
              to="/"
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 rounded-2xl bg-sand/60 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Home className="h-4 w-4 text-forest" />
              <span>{copy.nav.home}</span>
            </Link>

            <Link
              to="/shop"
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 rounded-2xl bg-sand/60 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Store className="h-4 w-4 text-forest" />
              <span>{copy.nav.shop}</span>
            </Link>

            <Link
              to="/track-order"
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 rounded-2xl bg-sand/60 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Truck className="h-4 w-4 text-forest" />
              <span>{copy.nav.trackOrder}</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                onClose();
                openCart();
              }}
              className="flex min-h-11 w-full items-center justify-between rounded-2xl bg-sand/60 px-4 py-3 text-left font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-forest" />
                <span>{copy.nav.cart}</span>
              </span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-forest px-1.5 text-[11px] font-bold text-cream">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Sign In / Account Section */}
            <div className="pt-2">
              {user ? (
                <div className="space-y-1.5 rounded-2xl bg-peach-light/60 p-2.5">
                  <Link
                    to="/account"
                    onClick={onClose}
                    className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 font-heading text-sm font-bold text-cocoa hover:bg-cream/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <User className="h-4 w-4 text-forest" />
                    <span>My Account</span>
                  </Link>
                  <Link
                    to="/account/orders"
                    onClick={onClose}
                    className="flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-cocoa/85 hover:bg-cream/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <span className="flex items-center gap-2.5">
                      <Package className="h-3.5 w-3.5 text-forest" />
                      <span>My Orders</span>
                    </span>
                    {activeOrdersCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-peach-dark px-1.5 text-[11px] font-bold text-cream">
                        {activeOrdersCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/account/reviews"
                    onClick={onClose}
                    className="flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-cocoa/85 hover:bg-cream/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <span className="flex items-center gap-2.5">
                      <Star className="h-3.5 w-3.5 text-forest" />
                      <span>Reviews</span>
                    </span>
                    {pendingReviewsCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-peach-dark px-1.5 text-[11px] font-bold text-cream">
                        {pendingReviewsCount}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      onClose();
                    }}
                    className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-cocoa/75 hover:bg-cream/80 hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-pill bg-forest px-4 py-3 font-heading text-sm font-bold text-cream hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <User className="h-4 w-4" />
                  <span>{copy.nav.signIn}</span>
                </Link>
              )}
            </div>
          </nav>
        </div>

        {/* Footer note in Drawer */}
        <div className="mt-6 rounded-3xl bg-peach-light/60 p-4 text-xs text-cocoa">
          <div className="flex items-center gap-2 font-bold text-forest">
            <Truck className="h-4 w-4 shrink-0" />
            <span>{copy.common.sameDayBadge}</span>
          </div>
          <p className="mt-1 leading-relaxed text-cocoa/80">
            Serving {brand.contact.city} families with hand-delivery and Cash on Delivery.
          </p>
        </div>
      </div>
    </div>
  );
};
