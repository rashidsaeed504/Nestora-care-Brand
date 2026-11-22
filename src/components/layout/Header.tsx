import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, MessageCircle, User } from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCartStore } from '@/store/cart';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { buildWhatsAppLink } from '@/lib/format';

export interface HeaderProps {
  onOpenMobileNav: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileNav, onOpenCart }) => {
  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, activeOrdersCount } = useCustomerAuth();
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
        <nav aria-label="Main Navigation" className="hidden items-center gap-6 md:flex">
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
          <a
            href="#categories"
            className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            {copy.nav.categories}
          </a>
          <a
            href="#why-us"
            className="rounded-pill px-3 py-1.5 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            Why Nestora
          </a>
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
              aria-label={`My Account${activeOrdersCount > 0 ? `, ${activeOrdersCount} active orders` : ''}`}
              className="relative flex items-center gap-1.5 rounded-pill bg-sand px-3.5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <User className="h-4 w-4 text-forest" />
              <span className="hidden sm:inline">Account</span>
              {activeOrdersCount > 0 && (
                <span
                  aria-label={`${activeOrdersCount} active orders`}
                  className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream"
                >
                  {activeOrdersCount}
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
