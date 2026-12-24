import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, MapPin } from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { homeConfig } from '@/config/home';
import { buildWhatsAppLink, formatPhoneDisplay } from '@/lib/format';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { useSettings, useCategories } from '@/hooks/useData';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const { categories } = useCategories();

  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to inquire about mother & baby essentials.'
  );

  const formattedPhone = formatPhoneDisplay(whatsAppNumber);
  const topCategories = categories.filter((c) => !c.parent_id && c.is_active);

  return (
    <footer className="relative bg-cocoa text-cream">
      {/* Seamless Cloud Divider smoothly transitioning into cocoa footer */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#3B2F2A" position="bottom" variant="clouds" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 md:px-8 md:pb-10 md:pt-14">
        {/* Main 4-Column Grid: Brand, Shop, Help, Account */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand Info & Lahore Promise */}
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center rounded-2xl bg-cream px-3.5 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-peach"
            >
              <img
                src={brand.logo.src}
                alt={brand.logo.alt}
                width={brand.logo.width}
                height={brand.logo.height}
                className="h-8 w-auto"
              />
            </Link>

            <p className="font-body text-sm leading-relaxed text-cream/85">
              {homeConfig.footer.description}
            </p>

            <div className="space-y-2 pt-1">
              <div className="inline-flex items-center gap-2 rounded-pill bg-cream/10 px-3.5 py-1.5 text-xs font-semibold text-cream">
                <MapPin className="h-3.5 w-3.5 text-peach-light" />
                <span>{homeConfig.footer.deliveringText}</span>
              </div>
              <p className="text-xs text-cream/75">{homeConfig.footer.paymentMention}</p>
            </div>
          </div>

          {/* Col 2: Shop Departments */}
          <div>
            <h3 className="mb-4 font-heading text-base font-bold text-cream">
              {homeConfig.footer.shopTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/shop"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  All Essentials
                </Link>
              </li>
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Help & Support */}
          <div>
            <h3 className="mb-4 font-heading text-base font-bold text-cream">
              {homeConfig.footer.helpTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/track-order"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  {copy.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link
                  to="/policies"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  Delivery &amp; Returns
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded py-1 font-semibold text-peach-light hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{formattedPhone}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Account (NO admin link per blueprint rule) */}
          <div>
            <h3 className="mb-4 font-heading text-base font-bold text-cream">
              {homeConfig.footer.accountTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/account"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  to="/account/orders"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  to="/account/reviews"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  My Reviews
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-flex min-h-[40px] items-center rounded text-cream/80 transition-colors hover:text-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
                >
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Soft dark pill container (NO borders!) */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl bg-cream/5 px-5 py-4 text-xs text-cream/75 sm:flex-row">
          <p>
            © {currentYear} {brand.name}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
            <Link
              to="/policies"
              className="inline-flex min-h-[40px] items-center hover:text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
            >
              Delivery &amp; Returns
            </Link>
            <Link
              to="/policies"
              className="inline-flex min-h-[40px] items-center hover:text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
            >
              Privacy Policy
            </Link>
            <Link
              to="/policies"
              className="inline-flex min-h-[40px] items-center hover:text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-cream"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
