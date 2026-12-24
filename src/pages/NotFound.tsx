import React from 'react';
import { Home, ShoppingBag, ArrowRight, LayoutDashboard, MessageCircle } from 'lucide-react';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';
import { CloudShape, MoonShape } from '@/components/ui/DecorativeShapes';
import { SEOHead } from '@/components/seo/SEOHead';

interface NotFoundProps {
  isAdmin?: boolean;
}

export const NotFound: React.FC<NotFoundProps> = ({ isAdmin = false }) => {
  return (
    <>
      <SEOHead
        title="404 — Page Not Found"
        description="The page you were looking for could not be found on Nestora."
      />
      <section className="relative overflow-hidden bg-cream py-16 text-center md:py-24">
        {/* Soft Cloud decorative elements */}
        <div className="pointer-events-none absolute left-6 top-8 opacity-75" aria-hidden="true">
          <CloudShape size={72} fill="#FBE3D2" />
        </div>
        <div className="pointer-events-none absolute right-8 top-12 opacity-80" aria-hidden="true">
          <MoonShape size={42} fill="#D5E0CF" />
        </div>

        <div className="relative mx-auto max-w-lg px-4">
          <div className="mx-auto mb-5 inline-flex h-24 w-24 items-center justify-center rounded-t-full rounded-b-3xl bg-peach-light font-heading text-3xl font-extrabold text-forest">
            404
          </div>

          <span className="block text-xs font-bold uppercase tracking-wider text-forest">
            {isAdmin ? 'Admin Portal' : 'Oops, Lost in the Clouds'}
          </span>

          <h1 className="mt-2 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
            Page Not Found
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-cocoa/80 sm:text-base">
            {isAdmin
              ? 'This admin page does not exist or may have been moved. Return to your dashboard to manage Nestora.'
              : 'The page you requested could not be found or has moved. Explore our mother and baby care essentials below.'}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isAdmin ? (
              <>
                <Button
                  to="/admin"
                  variant="primary"
                  size="md"
                  leadingIcon={<LayoutDashboard className="h-4 w-4" />}
                >
                  Back to Admin Dashboard
                </Button>
                <Button
                  to="/"
                  variant="sand"
                  size="md"
                  leadingIcon={<Home className="h-4 w-4" />}
                >
                  View Storefront
                </Button>
              </>
            ) : (
              <>
                <Button
                  to="/"
                  variant="primary"
                  size="md"
                  leadingIcon={<Home className="h-4 w-4" />}
                >
                  {copy.common.backToHome}
                </Button>
                <Button
                  to="/shop"
                  variant="sand"
                  size="md"
                  leadingIcon={<ShoppingBag className="h-4 w-4" />}
                >
                  Browse Shop
                </Button>
              </>
            )}
          </div>

          {!isAdmin && (
            <div className="mt-10 rounded-4xl bg-sand/75 p-6 text-left">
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
                <li>
                  <Button
                    to="/contact"
                    variant="ghost"
                    size="sm"
                    className="w-full justify-between !px-3 !py-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle className="h-3.5 w-3.5 text-forest" />
                      <span>Contact Care Team</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-forest" />
                  </Button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
