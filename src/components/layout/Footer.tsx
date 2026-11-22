import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Heart, MapPin, Clock, Phone } from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { buildWhatsAppLink } from '@/lib/format';
import { CloudDivider } from '@/components/ui/CloudDivider';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const whatsAppLink = buildWhatsAppLink(
    brand.contact.defaultWhatsApp,
    'Hi Nestora, I would like to inquire about mother & baby essentials.'
  );

  return (
    <footer className="relative bg-sand pt-6 text-cocoa">
      {/* Cloud divider at the top transitioning smoothly from the cream page background into the sand footer */}
      <CloudDivider
        fillColor="#FBF4EA"
        position="top"
        variant="clouds"
        className="-mt-16 mb-6 md:-mt-24"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand Info & Lahore Promise */}
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <img
                src={brand.logo.src}
                alt={brand.logo.alt}
                width={brand.logo.width}
                height={brand.logo.height}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-sm leading-relaxed text-cocoa/80">{brand.description}</p>
            <div className="inline-flex items-center gap-2 rounded-pill bg-cream px-3.5 py-1 text-xs font-semibold text-cocoa">
              <MapPin className="h-3.5 w-3.5 text-forest" />
              <span>{brand.contact.city} • Same-Day Delivery</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="mb-3 font-heading text-base font-bold text-cocoa">
              {copy.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="rounded text-cocoa/80 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  {copy.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="rounded text-cocoa/80 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  {copy.nav.shop}
                </Link>
              </li>
              <li>
                <a
                  href="#categories"
                  className="rounded text-cocoa/80 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  {copy.nav.categories}
                </a>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="rounded text-cocoa/80 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  {copy.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="rounded text-cocoa/80 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care & Policies */}
          <div>
            <h3 className="mb-3 font-heading text-base font-bold text-cocoa">
              {copy.footer.customerCare}
            </h3>
            <ul className="space-y-2.5 text-sm text-cocoa/85">
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-forest" />
                <span>Orders before 6 PM delivered today</span>
              </li>
              <li className="flex items-center gap-2">
                <Heart className="h-4 w-4 shrink-0 text-forest" />
                <span>Cash on Delivery (Lahore only)</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-forest" />
                <span>Help: {brand.contact.defaultPhone}</span>
              </li>
              <li className="pt-1">
                <Link
                  to="/policies"
                  className="rounded text-cocoa/85 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  Delivery &amp; Returns Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="rounded text-cocoa/85 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  Contact Care Team
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Direct WhatsApp Support */}
          <div className="space-y-3">
            <h3 className="font-heading text-base font-bold text-cocoa">Need assistance?</h3>
            <p className="text-xs leading-relaxed text-cocoa/85">
              Message our friendly care team directly on WhatsApp for baby care product questions or
              order inquiries.
            </p>
            <a
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-pill bg-forest px-5 py-3 text-xs font-bold text-cream transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{copy.common.contactWhatsApp}</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Soft pill note */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-none pt-6 text-center text-xs text-cocoa/80 md:flex-row md:text-left">
          <p>
            &copy; {currentYear} {brand.name}. {copy.footer.copyright}
          </p>
          <div className="flex items-center gap-2">
            <span>Hand-delivered with care across {brand.contact.city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
