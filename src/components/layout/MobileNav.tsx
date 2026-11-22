import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, MessageCircle, MapPin, Truck, User, LogOut, UserPlus } from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { buildWhatsAppLink } from '@/lib/format';

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { user, activeOrdersCount, signOut } = useCustomerAuth();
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

  const whatsAppLink = buildWhatsAppLink(
    brand.contact.defaultWhatsApp,
    'Hi Nestora, I would like to inquire about mother & baby essentials.'
  );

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
      <div className="relative z-10 flex h-full w-full max-w-xs flex-col justify-between bg-cream p-6 shadow-floating">
        <div>
          {/* Header row */}
          <div className="flex items-center justify-between pb-6">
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
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Lahore Delivery Notice Block */}
          <div className="mb-6 rounded-3xl bg-peach-light p-4 text-xs text-cocoa">
            <div className="flex items-center gap-2 font-bold text-forest">
              <Truck className="h-4 w-4" />
              <span>{copy.common.sameDayBadge}</span>
            </div>
            <p className="mt-1 leading-relaxed text-cocoa/80">
              Exclusively serving Lahore families with direct hand-delivery and Cash on Delivery.
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-2">
            {/* Account Item */}
            {user ? (
              <div className="mb-2 space-y-1.5 rounded-2xl bg-sand p-2">
                <Link
                  to="/account"
                  onClick={onClose}
                  className="flex items-center justify-between rounded-xl px-3 py-2 font-heading text-sm font-bold text-cocoa hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <span className="flex items-center gap-2">
                    <User className="h-4 w-4 text-forest" />
                    <span>My Account</span>
                  </span>
                  {activeOrdersCount > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                      {activeOrdersCount}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-cocoa/70 hover:bg-peach-light hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="mb-2 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-sand px-3 py-2.5 font-heading text-xs font-bold text-cocoa hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <User className="h-3.5 w-3.5 text-forest" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/signup"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-peach-light px-3 py-2.5 font-heading text-xs font-bold text-cocoa hover:bg-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <UserPlus className="h-3.5 w-3.5 text-forest" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}

            <Link
              to="/"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {copy.nav.home}
            </Link>
            <Link
              to="/shop"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {copy.nav.shop}
            </Link>
            <a
              href="#categories"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {copy.nav.categories}
            </a>
            <a
              href="#why-us"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              Why Nestora
            </a>
            <Link
              to="/track-order"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {copy.nav.trackOrder}
            </Link>
            <Link
              to="/cart"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              Basket &amp; Checkout
            </Link>
            <Link
              to="/about"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              About Nestora
            </Link>
            <Link
              to="/policies"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              Delivery &amp; Returns
            </Link>
            <Link
              to="/contact"
              onClick={onClose}
              className="rounded-2xl bg-sand/50 px-4 py-3 font-heading text-base font-bold text-cocoa hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              Contact Us
            </Link>
          </nav>
        </div>

        {/* Footer in Drawer: WhatsApp CTA and City details */}
        <div className="mt-6 space-y-4 pt-4">
          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-pill bg-forest px-4 py-3 text-sm font-bold text-cream transition-colors hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat on WhatsApp</span>
          </a>

          <div className="flex items-center justify-center gap-1.5 text-xs text-cocoa/70">
            <MapPin className="h-3.5 w-3.5 text-forest" />
            <span>
              {brand.contact.city}, {brand.contact.province}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
