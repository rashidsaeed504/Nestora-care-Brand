import React from 'react';
import { Home, ShoppingBag, ArrowRight } from 'lucide-react';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const NotFound: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Page Not Found"
        description="The page you were looking for could not be found on Nestora."
      />
      <div className="bg-cream py-16 text-center md:py-28">
        <div className="mx-auto max-w-lg px-4">
          <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-peach-light font-heading text-3xl font-bold text-forest">
            404
          </div>
          <h1 className="font-heading text-3xl font-bold text-cocoa sm:text-4xl">Page Not Found</h1>
          <p className="mt-3 text-base text-cocoa/85">
            The page you requested could not be found or has moved. Explore our mother and baby care
            catalog below.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/" variant="primary" size="md" icon={<Home className="h-4 w-4" />}>
              <span>{copy.common.backToHome}</span>
            </Button>
            <Button to="/shop" variant="sand" size="md" icon={<ShoppingBag className="h-4 w-4" />}>
              <span>Browse Shop</span>
            </Button>
          </div>

          <div className="mt-12 rounded-3xl bg-sand/70 p-6 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              Popular Destinations
            </span>
            <ul className="mt-3 space-y-2 text-sm text-cocoa/90">
              <li>
                <Button
                  to="/category/baby-care"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between !px-3 !py-2 text-left"
                >
                  <span>Baby Care Essentials</span>
                  <ArrowRight className="h-3.5 w-3.5 text-forest" />
                </Button>
              </li>
              <li>
                <Button
                  to="/category/mother-care"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between !px-3 !py-2 text-left"
                >
                  <span>Mother Care &amp; Maternity</span>
                  <ArrowRight className="h-3.5 w-3.5 text-forest" />
                </Button>
              </li>
              <li>
                <Button
                  to="/track-order"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between !px-3 !py-2 text-left"
                >
                  <span>Track Your Order</span>
                  <ArrowRight className="h-3.5 w-3.5 text-forest" />
                </Button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};
