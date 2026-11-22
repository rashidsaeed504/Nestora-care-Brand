import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Truck, ShieldCheck, AlertCircle, User } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { formatPKR, normalizePakistaniPhone, isValidPakistaniPhone } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { useOrderStore } from '@/store/order';
import { useSettings } from '@/hooks/useData';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { placeOrder } from '@/lib/api';
import { savePendingOrderClaim } from '@/lib/orderClaims';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, copy.errors.nameRequired)
    .max(100, 'Name must be 100 characters or fewer'),
  phone: z
    .string()
    .trim()
    .transform((val) => normalizePakistaniPhone(val))
    .refine((val) => isValidPakistaniPhone(val), {
      message: copy.errors.invalidPhone,
    }),
  area: z
    .string()
    .trim()
    .min(2, copy.errors.areaRequired)
    .max(100, 'Area must be 100 characters or fewer'),
  address: z
    .string()
    .trim()
    .min(5, copy.errors.addressRequired)
    .max(300, 'Address must be 300 characters or fewer'),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes must be 500 characters or fewer')
    .optional()
    .or(z.literal('')),
  // Honeypot field (hidden from legitimate users)
  website_trap: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, clearCart, getSubtotal } = useCartStore();
  const setLastOrder = useOrderStore((state) => state.setLastOrder);
  const { settings } = useSettings();
  const { user, profile, updateProfile, refreshActiveOrdersCount } = useCustomerAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [saveToProfile, setSaveToProfile] = useState(true);

  const subtotal = getSubtotal();
  const standardFee = settings?.delivery_fee !== undefined ? Number(settings.delivery_fee) : 150;
  const freeThreshold = settings?.free_delivery_above ? Number(settings.free_delivery_above) : 3000;
  const isFreeDelivery = subtotal >= freeThreshold;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : standardFee;
  const total = subtotal + deliveryFee;

  const rawCutoff = settings?.same_day_cutoff || '18:00';
  const cutoffTime = rawCutoff.startsWith('18') ? '6:00 PM' : rawCutoff.slice(0, 5);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: profile?.full_name || '',
      phone: profile?.phone || '',
      area: profile?.area || '',
      address: profile?.address || '',
      notes: '',
      website_trap: '',
    },
  });

  // Prefill from customer profile when loaded
  useEffect(() => {
    if (profile) {
      if (profile.full_name) setValue('name', profile.full_name);
      if (profile.phone) setValue('phone', profile.phone);
      if (profile.area) setValue('area', profile.area);
      if (profile.address) setValue('address', profile.address);
    }
  }, [profile, setValue]);

  const onSubmit = async (values: CheckoutFormValues) => {
    // Honeypot check: If bot filled the hidden honeypot, abort
    if (values.website_trap && values.website_trap.length > 0) {
      console.warn('Bot submission blocked via honeypot');
      return;
    }

    if (items.length === 0) {
      setSubmissionError('Your basket is empty. Please add essentials before checkout.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      // If user wants to save details to profile
      if (user && saveToProfile) {
        updateProfile({
          full_name: values.name,
          phone: values.phone,
          area: values.area,
          address: values.address,
        }).catch((err) => console.warn('Could not update profile:', err));
      }

      const orderResult = await placeOrder({
        customerName: values.name,
        phone: values.phone,
        area: values.area,
        address: values.address,
        notes: values.notes || null,
        items: items.map((i) => ({
          product_id: i.id,
          quantity: i.quantity,
        })),
        fallbackSubtotal: subtotal,
        fallbackDeliveryFee: deliveryFee,
      });

      // If this was a guest order, save the claim token to localStorage
      // Security note: Token is single-use and unguessable; never shown in UI or URL.
      if (orderResult.claimToken) {
        savePendingOrderClaim(orderResult.orderNumber, orderResult.claimToken);
      }

      // If user is signed in, immediately refresh active orders count and order history
      if (user) {
        refreshActiveOrdersCount().catch(() => {});
        window.dispatchEvent(
          new CustomEvent('nestora_order_placed', {
            detail: { orderNumber: orderResult.orderNumber },
          })
        );
      }

      // Save order receipt to store
      setLastOrder({
        orderId: orderResult.orderId,
        orderNumber: orderResult.orderNumber,
        customerName: values.name,
        phone: values.phone,
        area: values.area,
        address: values.address,
        notes: values.notes || null,
        items: [...items],
        subtotal,
        deliveryFee,
        total: orderResult.total || total,
        createdAt: new Date().toISOString(),
      });

      // Clear cart
      clearCart();

      // Redirect to Order Success
      navigate(`/order-success/${orderResult.orderNumber}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message === 'store_closed'
            ? 'The store is currently closed for new orders.'
            : err.message === 'insufficient_stock'
              ? 'One or more items in your cart exceeds available stock.'
              : err.message === 'invalid_items'
                ? 'Your order items could not be validated.'
                : err.message
          : copy.errors.generic;

      setSubmissionError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-cream py-16 text-center md:py-28">
        <SEOHead
          title="Checkout"
          description="Complete your Cash on Delivery order with Nestora."
        />
        <div className="mx-auto max-w-md px-4">
          <h1 className="font-heading text-3xl font-bold text-cocoa">Your Basket is Empty</h1>
          <p className="mt-3 text-sm text-cocoa/80">
            Please add essentials to your basket before proceeding to checkout.
          </p>
          <div className="mt-8">
            <Button to="/shop" variant="primary" size="lg">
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
        title="Checkout | Cash on Delivery Lahore"
        description="Fast, secure Cash on Delivery checkout for Lahore mothers and babies."
      />
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        {/* Back button */}
        <div className="mb-6">
          <Button to="/cart" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>Back to Basket</span>
          </Button>
        </div>

        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Lahore Same-Day Delivery
          </span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
            {copy.checkout.title}
          </h1>
          <p className="mt-2 text-sm text-cocoa/80">{copy.checkout.subheading}</p>
        </div>

        {submissionError && (
          <div className="mb-6 flex items-center gap-3 rounded-3xl bg-[#F8D7DA] p-4 text-sm font-semibold text-[#721C24]">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{submissionError}</span>
          </div>
        )}

        {/* Soft prompt for guests (never blocks checkout) */}
        {!user && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl bg-sage-light p-4 text-xs text-cocoa">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-forest shrink-0" />
              <span>
                Sign in to track this order and leave reviews, or continue below as a guest.
              </span>
            </div>
            <Button to="/login?from=/checkout" variant="secondary" size="sm">
              <span>Sign In</span>
            </Button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Form Details */}
            <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
              <h2 className="mb-4 font-heading text-xl font-bold text-cocoa">
                {copy.checkout.customerInfo}
              </h2>

              {/* Honeypot field (invisible to users) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_trap">Leave this blank</label>
                <input
                  id="website_trap"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website_trap')}
                />
              </div>

              <Input
                label={copy.checkout.nameLabel}
                placeholder={copy.checkout.namePlaceholder}
                error={errors.name?.message}
                required
                {...register('name')}
              />

              <Input
                label={copy.checkout.phoneLabel}
                placeholder={copy.checkout.phonePlaceholder}
                hint={copy.checkout.phoneHint}
                error={errors.phone?.message}
                required
                {...register('phone')}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label={copy.checkout.areaLabel}
                  placeholder={copy.checkout.areaPlaceholder}
                  error={errors.area?.message}
                  required
                  {...register('area')}
                />

                {/* Fixed City Block */}
                <div>
                  <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
                    {copy.checkout.cityLabel}
                  </label>
                  <div className="w-full rounded-2xl bg-cream px-4 py-3.5 text-sm font-bold text-forest">
                    {copy.checkout.cityValue}
                  </div>
                </div>
              </div>

              <Input
                label={copy.checkout.addressLabel}
                placeholder={copy.checkout.addressPlaceholder}
                error={errors.address?.message}
                required
                {...register('address')}
              />

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1.5 block font-heading text-sm font-semibold text-cocoa"
                >
                  {copy.checkout.notesLabel}
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  placeholder={copy.checkout.notesPlaceholder}
                  className="w-full resize-none rounded-2xl border-none bg-cream px-4 py-3 text-sm font-medium text-cocoa transition-colors placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  {...register('notes')}
                />
                {errors.notes?.message && (
                  <p className="mt-1 text-xs font-semibold text-[#B33A3A]">
                    {errors.notes.message}
                  </p>
                )}
              </div>

              {/* Save details to profile for signed-in customers */}
              {user && (
                <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-cocoa cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveToProfile}
                    onChange={(e) => setSaveToProfile(e.target.checked)}
                    className="h-4 w-4 rounded accent-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  />
                  <span>Save these delivery details to my profile</span>
                </label>
              )}

              {/* Delivery Cut-Off Notice */}
              <div className="space-y-1 rounded-3xl bg-peach-light p-4 text-xs text-cocoa">
                <div className="flex items-center gap-1.5 font-bold text-forest">
                  <Truck className="h-4 w-4" />
                  <span>{copy.common.sameDayBadge}</span>
                </div>
                <p>
                  Orders placed before {cutoffTime} are hand-delivered today. Orders after{' '}
                  {cutoffTime} arrive first thing tomorrow.
                </p>
              </div>

              {/* Payment Method Abstraction (Cash on Delivery) */}
              <div className="space-y-3 rounded-3xl bg-cream p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-forest">
                  {copy.checkout.paymentMethodHeading}
                </span>

                <div className="flex items-center justify-between rounded-2xl bg-sand/60 p-3.5 text-sm font-bold text-cocoa">
                  <span>{copy.common.cashOnDelivery}</span>
                  <span className="rounded-pill bg-forest px-3 py-0.5 text-xs text-cream">
                    Selected
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-cocoa/75">{copy.checkout.codNotice}</p>
              </div>
            </div>

            {/* Right Column: Order Summary & Place Order Button */}
            <div className="flex flex-col justify-between rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
              <div>
                <h2 className="mb-4 font-heading text-xl font-bold text-cocoa">
                  Order Summary ({items.length} {items.length === 1 ? 'item' : 'items'})
                </h2>

                <div className="mb-6 max-h-60 space-y-3 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs text-cocoa"
                    >
                      <span className="max-w-[200px] truncate font-medium">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-bold text-forest">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 rounded-3xl bg-cream p-4 text-sm text-cocoa">
                  <div className="flex justify-between">
                    <span className="text-cocoa/70">{copy.cart.subtotal}</span>
                    <span className="font-bold">{formatPKR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cocoa/70">{copy.cart.deliveryFee}</span>
                    <span className="font-bold text-forest">
                      {isFreeDelivery ? 'FREE' : formatPKR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-none pt-2 font-heading text-lg font-bold text-cocoa">
                    <span>{copy.cart.total}</span>
                    <span className="text-xl text-forest">{formatPKR(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <Button variant="primary" size="lg" fullWidth type="submit" disabled={isSubmitting}>
                  <span>
                    {isSubmitting ? copy.checkout.placingOrder : copy.checkout.placeOrderButton}
                  </span>
                </Button>

                <p className="text-center text-[11px] text-cocoa/70">
                  By clicking confirm, you agree to pay cash upon delivery.
                </p>

                <div className="flex items-center justify-center gap-2 pt-2 text-xs text-cocoa/70">
                  <ShieldCheck className="h-4 w-4 text-forest" />
                  <span>Direct {brand.contact.city} Team Delivery • Cash on Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
