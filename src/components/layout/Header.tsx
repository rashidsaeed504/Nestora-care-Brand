import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, MessageCircle, User, ChevronDown } from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCartStore } from '@/store/cart';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { useCategories } from '@/hooks/useData';
import { buildWhatsAppLink } from '@/lib/format';

export interface HeaderProps {
  onOpenMobileNav: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav, onOpenCart }) => {
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, activeOrdersCount, pendingReviewsCount } = useCustomerAuth();
  const { categories } = useCategories();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const topCategories = categories.filter((c) => !c.parent_id);

  const whatsAppLink = buildWhatsAppLink(
    brand.contact.defaultWhatsApp,
    'Hi Nestora, I would like to inquire about mother & baby essentials.'
  );

  return (
    <header className="relative z-30 w-full bg-cream">
      {/* Top Notice Band: Clean sand color block, no borders, no gradients */}
      <div className="bg-sand px-4 py-2 text-center text-xs font-semibold text-cocoa">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 md:gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-forest" />
            {copy.common.sameDayBadge}
          </span>
          <span className="hidden opacity-40 sm:inline">•</span>
          <span className="hidden sm:inline">{copy.common.cashOnDelivery}</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 rounded-2xl p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
        >
          <img
            src={brand.logo.src}
            alt={brand.logo.alt}
            width={brand.logo.width}
            height={brand.logo.height}
            className="h-10 w-auto md:h-12"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-3 lg:gap-5 md:flex">
          <Link
            to="/"
            className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            {copy.nav.home}
          </Link>
          <Link
            to="/shop"
            className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            {copy.nav.shop}
          </Link>

          {/* Top-Level Categories with Dropdowns */}
          {topCategories.map((cat) => {
            const children = categories.filter((c) => c.parent_id === cat.id);
            if (children.length === 0) {
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  {cat.name}
                </Link>
              );
            }

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => setOpenDropdown(cat.id)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  to={`/category/${cat.slug}`}
                  className="flex items-center gap-1 rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <span>{cat.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </Link>

                {/* Floating Layer Dropdown: Soft shadow allowed, NO borders, NO gradients */}
                {openDropdown === cat.id && (
                  <div className="absolute left-0 top-full z-50 mt-1 min-w-[210px] space-y-1 rounded-2xl bg-cream p-2 shadow-floating">
                    <Link
                      to={`/category/${cat.slug}`}
                      onClick={() => setOpenDropdown(null)}
                      className="block rounded-xl bg-sand/60 px-3 py-2 text-xs font-bold text-forest transition-colors hover:bg-peach-light"
                    >
                      All {cat.name}
                    </Link>
                    {children.map((child) => (
                      <Link
                        key={child.id}
                        to={`/category/${child.slug}`}
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-xl px-3 py-2 text-xs font-semibold text-cocoa transition-colors hover:bg-peach-light hover:text-forest"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <Link
            to="/track-order"
            className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            {copy.nav.trackOrder}
          </Link>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Direct WhatsApp link */}
          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Nestora care team on WhatsApp"
            className="hidden items-center gap-2 rounded-pill bg-sage-light px-4 py-2 text-xs font-bold text-cocoa transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95 lg:inline-flex"
          >
            <MessageCircle className="h-4 w-4 text-forest" />
            <span>WhatsApp</span>
          </a>

          {/* Account / Sign In */}
          {user ? (
            <Link
              to="/account"
              aria-label={`My Account${activeOrdersCount > 0 ? `, ${activeOrdersCount} active orders` : ''}${pendingReviewsCount > 0 ? `, ${pendingReviewsCount} reviews waiting` : ''}`}
              className="relative flex items-center gap-1.5 rounded-pill bg-sand px-3.5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <User className="h-4 w-4 text-forest" />
              <span className="hidden sm:inline">Account</span>
              {(activeOrdersCount > 0 || pendingReviewsCount > 0) && (
                <span
                  aria-label={`${activeOrdersCount} active orders, ${pendingReviewsCount} reviews waiting`}
                  className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream"
                >
                  {activeOrdersCount > 0 ? activeOrdersCount : pendingReviewsCount}
                </span>
              )}
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-pill bg-sand px-3.5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <User className="h-4 w-4 text-forest" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart (${itemCount} items)`}
            className="relative flex items-center gap-2 rounded-pill bg-sand px-4 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <ShoppingBag className="h-4 w-4 text-forest" />
            <span className="hidden sm:inline">{copy.nav.cart}</span>
            {itemCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-forest text-[11px] font-bold text-cream">
                {itemCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open mobile navigation menu"
            className="flex items-center justify-center rounded-2xl bg-sand p-2.5 text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
