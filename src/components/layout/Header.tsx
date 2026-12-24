import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Menu,
  MessageCircle,
  User,
  Search,
  X,
  ArrowRight,
  Truck,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCartStore } from '@/store/cart';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { useProducts, useSettings } from '@/hooks/useData';
import { homeConfig } from '@/config/home';
import { buildWhatsAppLink, formatPKR } from '@/lib/format';

export interface HeaderProps {
  onOpenMobileNav: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav, onOpenCart }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, activeOrdersCount, pendingReviewsCount } = useCustomerAuth();
  const { settings } = useSettings();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);

  // Lazy-load products ONLY when the user opens the search panel (faster initial page load!)
  const { products } = useProducts({ enabled: isSearchOpen });

  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to inquire about mother & baby essentials.'
  );

  // Focus input when search bar opens
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  // Close search on route change
  useEffect(() => {
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close search on Escape or outside click
  useEffect(() => {
    if (!isSearchOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (searchPanelRef.current && !searchPanelRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen]);

  const matchingProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setIsSearchOpen(false);
    if (q) {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinkClass = (path: string) =>
    `inline-flex min-h-10 items-center whitespace-nowrap rounded-pill px-2.5 py-2 font-body text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest lg:px-4 ${
      isActive(path)
        ? 'bg-sand text-forest'
        : 'text-cocoa hover:bg-sand/60 hover:text-forest'
    }`;

  return (
    <header className="sticky top-0 z-30 w-full bg-cream/95 shadow-floating/30">
      {/* 01A. MOBILE Slim Pill Announcement Bar (< md) */}
      <div className="bg-cream px-3 pt-2 md:hidden">
        <Link
          to="/shop"
          className="mx-auto flex min-h-[36px] max-w-md items-center justify-center gap-1.5 rounded-pill bg-forest px-3.5 py-1.5 text-center text-[11px] font-semibold text-cream transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
        >
          <Truck className="h-3.5 w-3.5 shrink-0 text-peach-light" />
          <span className="truncate">
            {settings?.store_open === false
              ? homeConfig.announcement.storeClosedMessage
              : 'Same-Day Delivery in Lahore  |  Cash on Delivery'}
          </span>
          <ArrowRight className="h-3 w-3 shrink-0 opacity-85" />
        </Link>
      </div>

      {/* 01B. DESKTOP Announcement Bar (md+ unchanged) */}
      <div className="hidden bg-forest px-4 py-1 text-center text-xs font-semibold text-cream md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
          <span className="py-1.5">
            {settings?.store_open === false
              ? homeConfig.announcement.storeClosedMessage
              : homeConfig.announcement.message}
          </span>
          <span className="opacity-45" aria-hidden="true">
            •
          </span>
          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 px-1 font-bold text-peach-light underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{homeConfig.announcement.whatsappLabel}</span>
          </a>
        </div>
      </div>

      {/* Main Navbar Container */}
      <div ref={searchPanelRef} className="relative bg-cream">
        {/* MOBILE HEADER ROW (< md): [Menu]   [Logo]   [Search] [Cart] */}
        <div className="mx-auto flex items-center justify-between px-3 py-2 md:hidden">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open mobile navigation menu"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl text-cocoa transition-colors hover:bg-sand/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <Menu className="h-6 w-6" />
          </button>

          <Link
            to="/"
            className="flex min-h-[40px] items-center rounded-2xl px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <img
              src={brand.logo.src}
              alt={brand.logo.alt}
              width={brand.logo.width}
              height={brand.logo.height}
              className="h-8 w-auto"
            />
          </Link>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-expanded={isSearchOpen}
              aria-label="Search essentials"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl text-cocoa transition-colors hover:bg-sand/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart (${itemCount} items)`}
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-2xl text-cocoa transition-colors hover:bg-sand/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-pill bg-forest px-1 text-[10px] font-bold text-cream">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* DESKTOP HEADER ROW (md+ unchanged): Logo | Home, Shop All, Track Order | Search, Cart, Sign In */}
        <div className="mx-auto hidden max-w-7xl items-center justify-between gap-2.5 px-4 py-2.5 md:flex lg:gap-4 lg:px-8 lg:py-3.5">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex min-h-[40px] shrink-0 items-center rounded-2xl px-1 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <img
              src={brand.logo.src}
              alt={brand.logo.alt}
              width={brand.logo.width}
              height={brand.logo.height}
              className="h-8 w-auto lg:h-11"
            />
          </Link>

          {/* Center Desktop Navigation: Home, Shop All, Track Order */}
          <nav aria-label="Main Navigation" className="flex items-center gap-1 lg:gap-2">
            <Link to="/" className={navLinkClass('/')}>
              {copy.nav.home}
            </Link>
            <Link to="/shop" className={navLinkClass('/shop')}>
              {copy.nav.shop}
            </Link>
            <Link to="/track-order" className={navLinkClass('/track-order')}>
              {copy.nav.trackOrder}
            </Link>
          </nav>

          {/* Right Action Controls: Search, Cart, Sign In (or Account) */}
          <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-expanded={isSearchOpen}
              aria-label="Search essentials"
              className={`flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-pill px-3 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest lg:min-h-11 lg:min-w-11 lg:gap-2 lg:px-4 lg:py-2.5 ${
                isSearchOpen
                  ? 'bg-forest text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              {isSearchOpen ? (
                <X className="h-4 w-4 shrink-0" />
              ) : (
                <Search className="h-4 w-4 shrink-0 text-forest" />
              )}
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart (${itemCount} items)`}
              className="relative flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-pill bg-sand px-3 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest lg:min-h-11 lg:min-w-11 lg:gap-2 lg:px-4 lg:py-2.5"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 text-forest" />
              <span>{copy.nav.cart}</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-forest px-1 text-[11px] font-bold text-cream">
                  {itemCount}
                </span>
              )}
            </button>

            {user ? (
              <Link
                to="/account"
                aria-label={`My Account${activeOrdersCount > 0 ? `, ${activeOrdersCount} active orders` : ''}${pendingReviewsCount > 0 ? `, ${pendingReviewsCount} reviews waiting` : ''}`}
                className="relative flex min-h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill bg-forest px-3 py-2 text-xs font-bold text-cream transition-colors hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest lg:min-h-11 lg:min-w-11 lg:px-4 lg:py-2.5"
              >
                <User className="h-4 w-4 shrink-0" />
                <span>{copy.nav.account}</span>
                {(activeOrdersCount > 0 || pendingReviewsCount > 0) && (
                  <span
                    aria-label={`${activeOrdersCount} active orders, ${pendingReviewsCount} reviews waiting`}
                    className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-peach-dark px-1 text-[11px] font-bold text-cream"
                  >
                    {activeOrdersCount > 0 ? activeOrdersCount : pendingReviewsCount}
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/login"
                aria-label="Sign In"
                className="flex min-h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill bg-forest px-3 py-2 text-xs font-bold text-cream transition-colors hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest lg:min-h-11 lg:min-w-11 lg:px-4 lg:py-2.5"
              >
                <User className="h-4 w-4 shrink-0" />
                <span>{copy.nav.signIn}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Search Panel */}
        {isSearchOpen && (
          <div className="absolute left-0 right-0 top-full z-40 bg-sand px-4 py-4 shadow-floating md:px-8">
            <div className="mx-auto max-w-3xl">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa/50">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search wipes, baby wash, diapers, formula, butter..."
                    aria-label="Search products"
                    className="w-full rounded-pill bg-cream py-3 pl-11 pr-10 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-cocoa/50 hover:bg-sand hover:text-cocoa"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-pill bg-forest px-5 py-2.5 text-xs font-bold text-cream transition-colors hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <span>Search</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              {searchQuery.trim().length > 0 && (
                <div className="mt-3 rounded-3xl bg-cream p-3">
                  {matchingProducts.length > 0 ? (
                    <div className="space-y-1.5">
                      {matchingProducts.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="flex items-center justify-between gap-3 rounded-2xl p-2 transition-colors hover:bg-sand/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sage-light p-1">
                              <img
                                src={product.images?.[0] || '/placeholder-baby-wash.svg'}
                                alt={product.name}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-heading text-sm font-bold text-cocoa">
                                {product.name}
                              </p>
                              {product.category?.name && (
                                <p className="text-[11px] font-semibold text-cocoa/60">
                                  {product.category.name}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 font-heading text-sm font-bold text-forest">
                            {formatPKR(Number(product.price))}
                          </span>
                        </Link>
                      ))}
                      <div className="pt-1 text-center">
                        <Link
                          to={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill px-4 py-1.5 text-xs font-bold text-forest hover:bg-sand/60"
                        >
                          <span>View all results for &ldquo;{searchQuery.trim()}&rdquo;</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <p className="py-4 text-center text-xs font-medium text-cocoa/70">
                      No essentials matched &ldquo;{searchQuery.trim()}&rdquo;. Try searching for
                      wipes, diapers, wash, or lotion.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
