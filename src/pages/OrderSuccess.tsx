import React from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Truck, ArrowRight, ShoppingBag } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { useOrderStore } from '@/store/order';
import { useSettings } from '@/hooks/useData';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { formatPKR, buildWhatsAppLink } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const OrderSuccess: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const lastOrder = useOrderStore((state) => state.lastOrder);
  const { settings } = useSettings();
  const { user } = useCustomerAuth();

  const num = orderNumber || (lastOrder?.orderNumber ? String(lastOrder.orderNumber) : '1001');
  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;

  const prefilledMessage = `Hi Nestora, I just placed order #${num}. Please confirm my same-day delivery to Lahore.`;
  const whatsAppLink = buildWhatsAppLink(whatsAppNumber, prefilledMessage);

  return (
    <div className="bg-cream py-10 md:py-20">
      <SEOHead
        title={`Order #${num} Confirmed`}
        description="Your Nestora mother and baby care order is confirmed for same-day delivery in Lahore."
      />
      <div className="mx-auto max-w-2xl px-4 md:px-8">
        <div className="rounded-4xl bg-sand p-6 text-center md:p-10">
          {/* Success Icon */}
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-peach-light text-forest">
            <CheckCircle2 className="h-10 w-10 text-forest" />
          </div>

          <span className="inline-block rounded-pill bg-sage-light px-4 py-1 text-xs font-bold text-cocoa">
            {copy.common.sameDayBadge}
          </span>

          <h1 className="mt-3 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl">
            {copy.orderSuccess.title}
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cocoa/80">
            {copy.orderSuccess.subtitle}
          </p>

          {/* Order Number Box */}
          <div className="my-6 rounded-3xl bg-cream p-5 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa/60">
              {copy.orderSuccess.orderNumberPrefix}
            </span>
            <div className="font-heading text-3xl font-black text-forest sm:text-4xl">#{num}</div>
            <p className="mt-1 text-xs text-cocoa/70">
              Payment Method: <span className="font-bold">{copy.common.cashOnDelivery}</span>
            </p>
          </div>

          {/* WhatsApp Direct Confirmation CTA */}
          <div className="space-y-3 rounded-3xl bg-peach-light p-5 text-center">
            <h3 className="font-heading text-base font-bold text-cocoa">
              Fast-track your order on WhatsApp
            </h3>
            <p className="text-xs leading-relaxed text-cocoa/80">
              Send your order number to our local Lahore team on WhatsApp for immediate dispatch
              confirmation.
            </p>
            <Button
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              icon={<MessageCircle className="h-5 w-5" />}
            >
              <span>{copy.orderSuccess.whatsAppConfirmCta}</span>
            </Button>
          </div>

          {/* Order Details Breakdown if available */}
          {lastOrder && String(lastOrder.orderNumber) === num && (
            <div className="mt-6 space-y-3 rounded-3xl bg-cream/70 p-5 text-left text-xs text-cocoa">
              <h4 className="font-heading text-sm font-bold text-cocoa">Delivery Details</h4>
              <div className="space-y-1">
                <p>
                  <span className="font-semibold text-cocoa/60">Recipient:</span>{' '}
                  {lastOrder.customerName}
                </p>
                <p>
                  <span className="font-semibold text-cocoa/60">Phone:</span> {lastOrder.phone}
                </p>
                <p>
                  <span className="font-semibold text-cocoa/60">Area:</span> {lastOrder.area},{' '}
                  {brand.contact.city}
                </p>
                <p>
                  <span className="font-semibold text-cocoa/60">Address:</span> {lastOrder.address}
                </p>
                {lastOrder.notes && (
                  <p>
                    <span className="font-semibold text-cocoa/60">Instructions:</span>{' '}
                    {lastOrder.notes}
                  </p>
                )}
              </div>

              <div className="border-none pt-2">
                <span className="font-semibold text-cocoa/60">Total Amount:</span>{' '}
                <span className="font-heading text-sm font-bold text-forest">
                  {formatPKR(lastOrder.total)}
                </span>
              </div>
            </div>
          )}

          {/* Guest Account Promotion */}
          {!user && (
            <div className="mt-6 rounded-3xl bg-sage-light p-5 text-center space-y-2">
              <h4 className="font-heading text-sm font-bold text-cocoa">
                Track future orders with ease
              </h4>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-cocoa/80">
                Create a Nestora account to access full order history, live delivery timelines, and share verified reviews of your baby essentials.
              </p>
              <div className="pt-1">
                <Button to="/signup" variant="secondary" size="sm">
                  <span>Create an Account</span>
                </Button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button to="/track-order" variant="sand" size="md" icon={<Truck className="h-4 w-4" />}>
              <span>Track This Order</span>
            </Button>

            <Button to="/shop" variant="ghost" size="md" icon={<ShoppingBag className="h-4 w-4" />}>
              <span>Continue Shopping</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
