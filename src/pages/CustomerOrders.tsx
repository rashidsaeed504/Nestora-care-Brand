import React from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, User, Star } from 'lucide-react';
import { brand } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { useCustomerOrders } from '@/hooks/useCustomerOrders';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

const statusBadgeMap: Record<string, { label: string; bg: string; text: string }> = {
  new: { label: 'Order Placed', bg: 'bg-peach-light', text: 'text-cocoa' },
  confirmed: { label: 'Confirmed', bg: 'bg-sage-light', text: 'text-forest' },
  out_for_delivery: { label: 'Out for Delivery', bg: 'bg-forest', text: 'text-cream' },
  delivered: { label: 'Delivered', bg: 'bg-sage-light', text: 'text-forest' },
  cancelled: { label: 'Cancelled', bg: 'bg-[#F8D7DA]', text: 'text-[#721C24]' },
};

export const CustomerOrders: React.FC = () => {
  const { activeOrdersCount, pendingReviewsCount } = useCustomerAuth();
  const { orders, totalCount, totalPages, currentPage, isLoading, error, goToPage } =
    useCustomerOrders(1, 10);

  return (
    <>
      <SEOHead
        title="My Orders"
        description={`View your order history and live delivery tracking with ${brand.name}.`}
        canonicalUrl="/account/orders"
      />

      <div className="bg-cream py-10 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          {/* Back link to /account */}
          <div className="mb-6">
            <Button to="/account" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
              <span>Back to Account</span>
            </Button>
          </div>

          {/* Page Heading */}
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-heading text-3xl font-bold text-cocoa">My Orders</h1>
              <p className="mt-1 text-xs text-cocoa/75">
                {totalCount} {totalCount === 1 ? 'order' : 'orders'} placed with your account
              </p>
            </div>
            <Button to="/shop" variant="secondary" size="sm" icon={<ShoppingBag className="h-4 w-4" />}>
              <span>Shop Essentials</span>
            </Button>
          </div>

          {/* Account Shared Navigation Tabs */}
          <div className="mb-8 flex flex-wrap gap-2">
            <Link
              to="/account"
              className="flex items-center gap-2 rounded-pill bg-sand px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>

            <button
              type="button"
              className="flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-xs font-bold text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Package className="h-4 w-4" />
              <span>Orders</span>
              {activeOrdersCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            <Link
              to="/account/reviews"
              className="flex items-center gap-2 rounded-pill bg-sand px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Star className="h-4 w-4" />
              <span>Reviews</span>
              {pendingReviewsCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {pendingReviewsCount}
                </span>
              )}
            </Link>
          </div>

          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-4xl bg-sand p-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full bg-forest/20 p-2">
                  <div className="h-full w-full rounded-full bg-forest" />
                </div>
                <span className="font-heading text-xs font-bold text-cocoa">Loading your orders...</span>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-4xl bg-sand p-8 text-center text-cocoa">
              <p className="text-xs text-cocoa/80">{error}</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-4xl bg-sand p-12 text-center text-cocoa">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-peach-light text-forest">
                <Package className="h-8 w-8" />
              </div>
              <h2 className="font-heading text-xl font-bold text-cocoa">No orders placed yet</h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-cocoa/75">
                Orders you place while signed in to this account will appear here with live tracking
                and receipt details.
              </p>
              <div className="mt-6">
                <Button to="/shop" variant="primary" size="md">
                  <span>Browse Gentle Essentials</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Order List */}
              {orders.map((order) => {
                const badge = statusBadgeMap[order.status] || {
                  label: order.status,
                  bg: 'bg-sand',
                  text: 'text-cocoa',
                };
                const itemCount = order.order_items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <Link
                    key={order.id}
                    to={`/account/orders/${order.order_number}`}
                    className="block rounded-4xl bg-sand p-6 text-cocoa transition-colors hover:bg-peach-light/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-heading text-base font-bold text-cocoa md:text-lg">
                            Order #{order.order_number}
                          </span>
                          <span
                            className={`rounded-pill px-3 py-0.5 text-xs font-bold ${badge.bg} ${badge.text}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-cocoa/70">
                          Placed on{' '}
                          {new Date(order.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6">
                        <div className="text-left sm:text-right">
                          <span className="text-xs text-cocoa/60 font-semibold">
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                          </span>
                          <div className="font-heading text-base font-bold text-forest">
                            {formatPKR(order.total)}
                          </div>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-cocoa transition-transform group-hover:translate-x-1">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand text-cocoa transition-colors hover:bg-peach-light disabled:opacity-40 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <span className="px-4 text-xs font-bold text-cocoa">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand text-cocoa transition-colors hover:bg-peach-light disabled:opacity-40 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
