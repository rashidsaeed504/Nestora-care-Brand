import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Truck, ShieldCheck } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const Checkout: React.FC = () => {
  const { items, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  return (
    <div className="bg-cream py-10 md:py-16">
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>{copy.common.continueShopping}</span>
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Lahore Delivery
          </span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
            {copy.checkout.title}
          </h1>
          <p className="mt-2 text-sm text-cocoa/80">{copy.checkout.subheading}</p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Form preview */}
          <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
            <h2 className="mb-4 font-heading text-xl font-bold text-cocoa">
              {copy.checkout.customerInfo}
            </h2>

            <Input
              label={copy.checkout.nameLabel}
              placeholder={copy.checkout.namePlaceholder}
              defaultValue="Fatima Ali"
              readOnly
            />

            <Input
              label={copy.checkout.phoneLabel}
              placeholder={copy.checkout.phonePlaceholder}
              defaultValue="03001234567"
              hint={copy.checkout.phoneHint}
              readOnly
            />

            <Input
              label={copy.checkout.areaLabel}
              placeholder={copy.checkout.areaPlaceholder}
              defaultValue="DHA Phase 5, Lahore"
              readOnly
            />

            <Input
              label={copy.checkout.addressLabel}
              placeholder={copy.checkout.addressPlaceholder}
              defaultValue="House 124, Sector C"
              readOnly
            />

            {/* Same-day notice */}
            <div className="space-y-1 rounded-3xl bg-peach-light p-4 text-xs text-cocoa">
              <div className="flex items-center gap-1.5 font-bold text-forest">
                <Truck className="h-4 w-4" />
                <span>{copy.common.sameDayBadge}</span>
              </div>
              <p>{copy.checkout.sameDayNotice}</p>
            </div>

            {/* Payment method */}
            <div className="space-y-2 rounded-3xl bg-cream p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                {copy.checkout.paymentMethodHeading}
              </span>
              <div className="flex items-center justify-between text-sm font-bold text-cocoa">
                <span>{copy.common.cashOnDelivery}</span>
                <span className="rounded-pill bg-forest px-3 py-0.5 text-xs text-cream">
                  Selected
                </span>
              </div>
              <p className="text-xs text-cocoa/75">{copy.checkout.codNotice}</p>
            </div>
          </div>

          {/* Right Summary preview */}
          <div className="flex flex-col justify-between rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
            <div>
              <h2 className="mb-4 font-heading text-xl font-bold text-cocoa">Order Summary</h2>

              <div className="mb-6 space-y-3 divide-y-0">
                {items.length === 0 ? (
                  <p className="text-sm text-cocoa/70">No items selected in cart yet.</p>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs text-cocoa"
                    >
                      <span className="max-w-[180px] truncate font-medium">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-bold text-forest">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2 rounded-3xl bg-cream p-4 text-sm text-cocoa">
                <div className="flex justify-between">
                  <span className="text-cocoa/70">{copy.cart.subtotal}</span>
                  <span className="font-bold">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cocoa/70">{copy.cart.deliveryFee}</span>
                  <span className="font-bold text-forest">Rs. 0 (Free Promotion)</span>
                </div>
                <div className="flex justify-between pt-2 font-heading text-lg font-bold text-cocoa">
                  <span>{copy.cart.total}</span>
                  <span className="text-forest">{formatPKR(subtotal)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <Button variant="primary" size="lg" fullWidth disabled>
                <span>{copy.checkout.placeOrderButton}</span>
              </Button>
              <p className="text-center text-xs text-cocoa/60">
                Order submission via place_order RPC connects in Phase 3.
              </p>

              <div className="flex items-center justify-center gap-2 text-xs text-cocoa/70">
                <ShieldCheck className="h-4 w-4 text-forest" />
                <span>Verified {brand.market.targetCity} Direct Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
