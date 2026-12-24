import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { useSettings } from '@/hooks/useData';
import { formatPKR, formatCutoffTime } from '@/lib/format';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const CartPage: React.FC = () => {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const { settings } = useSettings();
  const subtotal = getSubtotal();

  const standardFee = settings?.delivery_fee !== undefined ? Number(settings.delivery_fee) : 150;
  const freeThreshold = settings?.free_delivery_above ? Number(settings.free_delivery_above) : 3000;
  const isFreeDelivery = subtotal >= freeThreshold;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : standardFee;
  const total = subtotal + deliveryFee;

  const cutoffTime = formatCutoffTime(settings?.same_day_cutoff);

  if (items.length === 0) {
    return (
      <div className="bg-cream py-16 text-center md:py-28">
        <SEOHead
          title="Shopping Basket"
          description="Your shopping basket is currently empty. Shop gentle mother and baby care products in Lahore."
        />
        <div className="mx-auto max-w-md px-4">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-peach-light text-forest">
            <ShoppingBag className="h-12 w-12" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-cocoa">{copy.cart.emptyTitle}</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa/80">{copy.cart.emptySubtext}</p>
          <div className="mt-8">
            <Button
              to="/shop"
              variant="primary"
              size="lg"
              icon={<ArrowRight className="h-4 w-4" />}
            >
              <span>{copy.common.shopNow}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream py-8 md:py-16">
      <SEOHead
        title="Shopping Basket"
        description="Review your items before Cash on Delivery checkout."
      />
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        {/* Back Link */}
        <div className="mb-6">
          <Button to="/shop" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.continueShopping}</span>
          </Button>
        </div>

        <div className="mb-8 flex items-baseline justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              Your Basket
            </span>
            <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
              {copy.cart.title}
            </h1>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="text-cocoa/60 hover:text-[#B33A3A]"
          >
            Clear Basket
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-4xl bg-sand p-4 sm:p-5">
                {/* Image in Arch Mask in sage-light */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-b-2xl rounded-t-3xl bg-sage-light p-1">
                  <img
                    src={item.imageUrl || '/placeholder-baby-wash.svg'}
                    alt={item.name}
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="block truncate font-heading text-base font-bold text-cocoa hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 font-heading text-base font-bold text-forest">
                    {formatPKR(item.price)}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    {/* Quantity Selector */}
                    <div className="inline-flex items-center rounded-pill bg-cream p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-cocoa hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        <Minus className="h-4 w-4 shrink-0" />
                      </button>
                      <span className="mx-3 text-xs font-bold text-cocoa">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase quantity"
                        className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-cocoa hover:text-forest disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        <Plus className="h-4 w-4 shrink-0" />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-cocoa/40 transition-colors hover:text-[#B33A3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                    >
                      <Trash2 className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-5">
            <div className="space-y-6 rounded-4xl bg-peach-light p-6 md:p-8">
              <h2 className="font-heading text-xl font-bold text-cocoa">Order Summary</h2>

              <div className="space-y-3 rounded-3xl bg-cream p-5 text-sm text-cocoa">
                <div className="flex justify-between">
                  <span className="text-cocoa/75">{copy.cart.subtotal}</span>
                  <span className="font-bold">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cocoa/75">{copy.cart.deliveryFee}</span>
                  <span className="font-bold text-forest">
                    {isFreeDelivery ? 'FREE' : formatPKR(deliveryFee)}
                  </span>
                </div>
                {subtotal < freeThreshold && (
                  <p className="pt-1 text-[11px] text-cocoa/60">
                    Add {formatPKR(freeThreshold - subtotal)} more for free delivery across Lahore.
                  </p>
                )}
                <div className="flex justify-between border-none pt-3 font-heading text-lg font-bold text-cocoa">
                  <span>{copy.cart.total}</span>
                  <span className="text-xl text-forest">{formatPKR(total)}</span>
                </div>
              </div>

              {/* Delivery notice */}
              <div className="space-y-1 rounded-3xl bg-sand p-4 text-xs text-cocoa">
                <div className="flex items-center gap-1.5 font-bold text-forest">
                  <Truck className="h-4 w-4" />
                  <span>{copy.common.sameDayBadge}</span>
                </div>
                <p className="text-cocoa/80">
                  Orders placed before {cutoffTime} delivered today. Pay cash on delivery.
                </p>
              </div>

              <Button
                to="/checkout"
                variant="primary"
                size="lg"
                fullWidth
                trailingIcon={<ArrowRight className="h-4 w-4" />}
              >
                {copy.cart.checkoutButton}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
