import React, { useState } from 'react';
import { ArrowLeft, Search, Truck, CheckCircle2, AlertCircle, MessageCircle } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Pill } from '@/components/ui/Pill';
import {
  isValidPakistaniPhone,
  normalizePakistaniPhone,
  formatPKR,
  buildWhatsAppLink,
} from '@/lib/format';
import { trackOrderLookup, type TrackOrderOutput } from '@/lib/api';
import { useOrderStore } from '@/store/order';
import { SEOHead } from '@/components/seo/SEOHead';

export const TrackOrder: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [orderNumberError, setOrderNumberError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TrackOrderOutput | null>(null);
  const [searched, setSearched] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const lastOrder = useOrderStore((state) => state.lastOrder);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    setOrderNumberError('');
    setNotFound(false);

    const normPhone = normalizePakistaniPhone(phone);
    if (!normPhone) {
      setPhoneError('Please enter your phone number.');
      return;
    }
    if (!isValidPakistaniPhone(normPhone)) {
      setPhoneError(copy.errors.invalidPhone);
      return;
    }

    const num = parseInt(orderNumber.trim(), 10);
    if (isNaN(num) || num <= 0) {
      setOrderNumberError('Please enter a valid numeric order number (e.g. 1001).');
      return;
    }

    setIsLoading(true);
    setSearched(true);

    try {
      // 1. Try real Supabase track_order RPC
      const liveData = await trackOrderLookup(num, normPhone);

      if (liveData) {
        setResult(liveData);
        setNotFound(false);
      } else if (
        lastOrder &&
        lastOrder.orderNumber === num &&
        normalizePakistaniPhone(lastOrder.phone) === normPhone
      ) {
        // Fallback to recent local receipt in dev
        setResult({
          orderNumber: lastOrder.orderNumber,
          status: 'new',
          total: lastOrder.total,
          createdAt: lastOrder.createdAt,
        });
        setNotFound(false);
      } else {
        setResult(null);
        setNotFound(true);
      }
    } catch (err) {
      console.warn('Track order lookup exception:', err);
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { key: 'new', label: 'Order Placed' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'out_for_delivery', label: 'Out for Delivery' },
    { key: 'delivered', label: 'Delivered' },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'new':
        return 0;
      case 'confirmed':
        return 1;
      case 'out_for_delivery':
        return 2;
      case 'delivered':
        return 3;
      default:
        return 0;
    }
  };

  const currentStep = result ? getStepIndex(result.status) : 0;
  const isCancelled = result?.status === 'cancelled';

  const whatsAppLink = buildWhatsAppLink(
    brand.contact.defaultWhatsApp,
    `Hi Nestora, I would like to check delivery progress on order #${orderNumber || '1001'}.`
  );

  return (
    <div className="bg-cream py-10 md:py-16">
      <SEOHead
        title="Track Your Order | Lahore"
        description="Track your Nestora order status in real-time. Enter your order number and mobile number to see delivery progress."
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Track Order', item: '/track-order' },
        ]}
      />
      <div className="mx-auto max-w-2xl px-4 md:px-8">
        <div className="mb-6">
          <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.backToHome}</span>
          </Button>
        </div>

        <div className="rounded-4xl bg-sand p-6 md:p-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-peach-light text-forest">
            <Truck className="h-7 w-7" />
          </div>

          <h1 className="font-heading text-2xl font-bold text-cocoa sm:text-3xl">
            {copy.trackOrder.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-cocoa/80">
            {copy.trackOrder.description}
          </p>

          <form onSubmit={handleTrack} className="mt-8 space-y-4">
            <Input
              label={copy.trackOrder.phoneLabel}
              placeholder={copy.trackOrder.phonePlaceholder}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError('');
              }}
              error={phoneError}
              hint="11 digits starting with 03 (e.g. 03001234567)"
              required
            />

            <Input
              label={copy.trackOrder.orderNumberLabel}
              placeholder={copy.trackOrder.orderNumberPlaceholder}
              value={orderNumber}
              onChange={(e) => {
                setOrderNumber(e.target.value);
                if (orderNumberError) setOrderNumberError('');
              }}
              error={orderNumberError}
              hint="Enter your order number without the # symbol"
              required
            />

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                type="submit"
                disabled={isLoading}
                loading={isLoading}
                leadingIcon={<Search className="h-4 w-4" />}
              >
                {isLoading ? 'Checking...' : copy.trackOrder.trackButton}
              </Button>
            </div>
          </form>

          {/* Result Card */}
          {searched && result && (
            <div className="mt-8 space-y-6 rounded-3xl bg-cream p-6 text-cocoa">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cocoa/60">
                    Order Details
                  </span>
                  <h3 className="font-heading text-xl font-bold text-forest">
                    Order #{result.orderNumber}
                  </h3>
                </div>

                <Pill variant={isCancelled ? 'peach' : 'forest'} size="md">
                  {isCancelled
                    ? 'Cancelled'
                    : result.status === 'delivered'
                      ? 'Delivered'
                      : result.status === 'out_for_delivery'
                        ? 'Out for Delivery'
                        : result.status === 'confirmed'
                          ? 'Confirmed'
                          : 'Order Placed'}
                </Pill>
              </div>

              {/* Status Stepper */}
              {!isCancelled ? (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    {steps.map((s, idx) => {
                      const isDone = idx <= currentStep;
                      const isCurrent = idx === currentStep;
                      return (
                        <div key={s.key} className="flex flex-col items-center">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                              isDone ? 'bg-forest text-cream' : 'bg-sand text-cocoa/40'
                            }`}
                          >
                            {isDone ? <CheckCircle2 className="h-4 w-4" /> : <span>{idx + 1}</span>}
                          </div>
                          <span
                            className={`mt-1.5 text-[10px] font-bold leading-tight ${
                              isCurrent
                                ? 'font-extrabold text-forest'
                                : isDone
                                  ? 'font-semibold text-cocoa'
                                  : 'text-cocoa/40'
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-peach-light p-4 text-xs font-semibold text-cocoa">
                  This order was cancelled. Items have been safely restocked.
                </div>
              )}

              {/* Order meta */}
              <div className="space-y-1.5 rounded-2xl bg-sand/60 p-4 text-xs text-cocoa/80">
                <div className="flex justify-between">
                  <span>Order Total:</span>
                  <span className="font-bold text-forest">{formatPKR(result.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Method:</span>
                  <span className="font-bold">Cash on Delivery</span>
                </div>
                <div className="flex justify-between">
                  <span>Placed On:</span>
                  <span>{new Date(result.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* WhatsApp Help CTA */}
              <div className="pt-2 text-center">
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-forest hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Have questions about this delivery? Message our team</span>
                </a>
              </div>
            </div>
          )}

          {/* Not Found State */}
          {searched && notFound && (
            <div className="mt-8 space-y-3 rounded-3xl bg-peach-light p-6 text-center text-cocoa">
              <AlertCircle className="mx-auto h-8 w-8 text-forest" />
              <h3 className="font-heading text-base font-bold text-cocoa">No Order Found</h3>
              <p className="mx-auto max-w-sm text-xs leading-relaxed text-cocoa/80">
                We could not find an order matching #{orderNumber} for phone number {phone}. Please
                verify your details or contact us directly on WhatsApp.
              </p>
              <div className="flex justify-center pt-2">
                <Button
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="sm"
                  icon={<MessageCircle className="h-4 w-4" />}
                >
                  <span>Inquire on WhatsApp</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
