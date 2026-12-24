import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Truck, User, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';

export interface MobileBottomNavProps {
  onOpenCart: () => void;
}

/**
 * Sticky mobile-only bottom tab bar (hidden on md+ PC/tablet viewports).
 * Gives mobile shoppers one-thumb access to Home, Shop, Track, Account, and Cart.
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenCart }) => {
  const location = useLocation();
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, activeOrdersCount, pendingReviewsCount } = useCustomerAuth();

  const isHome = location.pathname === '/';
  const isShop =
    location.pathname.startsWith('/shop') ||
    location.pathname.startsWith('/category') ||
    location.pathname.startsWith('/product');
  const isTrack = location.pathname.startsWith('/track-order');
  const isAccount =
    location.pathname.startsWith('/account') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/signup');

  const accountBadge = activeOrdersCount > 0 ? activeOrdersCount : pendingReviewsCount;

  const itemClass = (active: boolean) =>
    `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
      active ? 'text-forest' : 'text-cocoa/70 hover:text-cocoa'
    }`;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 rounded-t-3xl bg-cream/95 pb-[env(safe-area-inset-bottom,0px)] shadow-floating md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center">
        <Link to="/" className={itemClass(isHome)}>
          <Home className={`h-5 w-5 ${isHome ? 'fill-forest text-forest' : ''}`} />
          <span>Home</span>
        </Link>

        <Link to="/shop" className={itemClass(isShop)}>
          <LayoutGrid className="h-5 w-5" />
          <span>Shop</span>
        </Link>

        <Link to="/track-order" className={itemClass(isTrack)}>
          <Truck className="h-5 w-5" />
          <span>Track</span>
        </Link>

        <Link to={user ? '/account' : '/login'} className={itemClass(isAccount)}>
          <span className="relative flex items-center justify-center">
            <User className="h-5 w-5" />
            {user && accountBadge > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-peach-dark px-1 text-[9px] font-bold text-cream">
                {accountBadge}
              </span>
            )}
          </span>
          <span>{user ? 'Account' : 'Sign In'}</span>
        </Link>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open cart (${itemCount} items)`}
          className={itemClass(false)}
        >
          <span className="relative flex items-center justify-center">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-forest px-1 text-[9px] font-bold text-cream">
                {itemCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>
      </div>
    </nav>
  );
};
