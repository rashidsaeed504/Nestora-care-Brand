import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, MapPin, CreditCard, AlertCircle, Star, Check } from 'lucide-react';
import { brand } from '@/config/brand';
import { formatPKR, buildWhatsAppLink } from '@/lib/format';
import { useCustomerOrderDetail } from '@/hooks/useCustomerOrderDetail';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';
import { fetchCustomerReviewsForProducts } from '@/lib/reviews';
import { WriteReviewModal } from '@/components/reviews/WriteReviewModal';
import type { CustomerReviewItem } from '@/types/database';

const statusBadgeMap: Record<string, { label: string; bg: string; text: string }> = {
  new: { label: 'Order Placed', bg: 'bg-peach-light', text: 'text-cocoa' },
  confirmed: { label: 'Confirmed', bg: 'bg-sage-light', text: 'text-forest' },
  out_for_delivery: { label: 'Out for Delivery', bg: 'bg-forest', text: 'text-cream' },
  delivered: { label: 'Delivered', bg: 'bg-sage-light', text: 'text-forest' },
  cancelled: { label: 'Cancelled', bg: 'bg-[#F8D7DA]', text: 'text-[#721C24]' },
};

export const CustomerOrderDetail: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const parsedNum = parseInt(orderNumber || '', 10);

  const { order, isLoading, error } = useCustomerOrderDetail(parsedNum);

  const [reviewsMap, setReviewsMap] = useState<Record<string, CustomerReviewItem>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string;
    name: string;
    existingReview?: CustomerReviewItem | null;
  } | null>(null);

  const loadOrderReviews = useCallback(async () => {
    if (!order || order.status !== 'delivered') return;
    const pids = order.order_items
      .map((i) => i.product_id)
      .filter((id): id is string => Boolean(id));
    if (pids.length > 0) {
      const map = await fetchCustomerReviewsForProducts(pids);
      setReviewsMap(map);
    }
  }, [order]);

  useEffect(() => {
    loadOrderReviews();
  }, [loadOrderReviews]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full bg-forest/20 p-2">
            <div className="h-full w-full rounded-full bg-forest" />
          </div>
          <span className="font-heading text-sm font-semibold text-cocoa">
            Loading order details...
          </span>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-cream py-16 md:py-24">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-peach-light text-cocoa">
            <AlertCircle className="h-7 w-7 text-forest" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-cocoa">Order Not Found</h1>
          <p className="mt-2 text-xs leading-relaxed text-cocoa/75">
            {error || 'This order does not exist or does not belong to your account.'}
          </p>
          <div className="mt-6">
            <Button to="/account/orders" variant="primary" size="md">
              <span>View My Orders</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const badge = statusBadgeMap[order.status] || {
    label: order.status,
    bg: 'bg-sand',
    text: 'text-cocoa',
  };

  const whatsAppHelpLink = buildWhatsAppLink(
    brand.contact.defaultWhatsApp,
    `Hi Nestora care team, I need assistance with my order #${order.order_number}.`
  );

  const isDelivered = order.status === 'delivered';

  return (
    <>
      <SEOHead
        title={`Order #${order.order_number} Tracking`}
        description={`Live delivery timeline and order receipt for order #${order.order_number}.`}
        canonicalUrl={`/account/orders/${order.order_number}`}
      />

      <div className="bg-cream py-10 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          {/* Back link */}
          <div className="mb-6">
            <Button to="/account/orders" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
              <span>Back to Orders</span>
            </Button>
          </div>

          {/* Top Title Banner */}
          <div className="mb-8 rounded-4xl bg-sand p-6 text-cocoa md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-heading text-2xl font-bold text-cocoa md:text-3xl">
                    Order #{order.order_number}
                  </h1>
                  <span
                    className={`rounded-pill px-3 py-0.5 text-xs font-bold ${badge.bg} ${badge.text}`}
                  >
                    {badge.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-cocoa/70">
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

              {/* Direct WhatsApp Support Link */}
              <a
                href={whatsAppHelpLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-pill bg-sage-light px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              >
                <MessageCircle className="h-4 w-4 text-forest" />
                <span>WhatsApp Care Team</span>
              </a>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="mb-8">
            <OrderTimeline order={order} />
          </div>

          {/* Details Grid: Left Column Items, Right Column Summary & Address */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Ordered Items */}
            <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8 lg:col-span-7">
              <h2 className="mb-6 font-heading text-lg font-bold text-cocoa">
                Ordered Essentials ({order.order_items.length})
              </h2>

              <div className="space-y-4">
                {order.order_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-3xl bg-cream p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="font-heading text-sm font-bold text-cocoa">
                        {item.product_name}
                      </h3>
                      <p className="mt-0.5 text-xs text-cocoa/70">
                        {formatPKR(item.unit_price)} × {item.quantity}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="font-heading text-sm font-bold text-forest">
                        {formatPKR(item.unit_price * item.quantity)}
                      </div>

                      {/* Review Action for delivered items: shows "Reviewed · Edit" or "Write review" */}
                      {isDelivered && item.product_id && (
                        reviewsMap[item.product_id] ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProduct({
                                id: item.product_id!,
                                name: item.product_name,
                                existingReview: reviewsMap[item.product_id!],
                              });
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-pill bg-sage-light px-3 py-1.5 text-[11px] font-bold text-forest transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                          >
                            <Check className="h-3 w-3 text-forest" />
                            <span>Reviewed · Edit</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProduct({
                                id: item.product_id!,
                                name: item.product_name,
                                existingReview: null,
                              });
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-pill bg-peach-light px-3 py-1.5 text-[11px] font-bold text-cocoa transition-colors hover:bg-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                          >
                            <Star className="h-3 w-3 text-forest" />
                            <span>Write review</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Address & Payment Summary */}
            <div className="space-y-6 lg:col-span-5">
              {/* Delivery Address Card */}
              <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8">
                <div className="flex items-center gap-2 mb-4 font-heading text-base font-bold text-cocoa">
                  <MapPin className="h-4 w-4 text-forest" />
                  <span>Delivery Address</span>
                </div>

                <div className="space-y-1.5 text-xs text-cocoa/80 leading-relaxed">
                  <p>
                    <strong className="text-cocoa font-semibold">Recipient:</strong> {order.customer_name}
                  </p>
                  <p>
                    <strong className="text-cocoa font-semibold">Phone:</strong> {order.phone}
                  </p>
                  <p>
                    <strong className="text-cocoa font-semibold">Area:</strong> {order.area}, Lahore
                  </p>
                  <p>
                    <strong className="text-cocoa font-semibold">Address:</strong> {order.address}
                  </p>
                  {order.notes && (
                    <p className="pt-2 text-cocoa/70 italic">
                      &ldquo;{order.notes}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Payment & Totals Card */}
              <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8">
                <div className="flex items-center gap-2 mb-4 font-heading text-base font-bold text-cocoa">
                  <CreditCard className="h-4 w-4 text-forest" />
                  <span>Payment &amp; Totals</span>
                </div>

                <div className="mb-4 rounded-2xl bg-cream p-3 text-xs font-semibold text-cocoa">
                  Payment Method:{' '}
                  <span className="font-bold text-forest">Cash on Delivery (COD)</span>
                </div>

                <div className="space-y-2 text-xs text-cocoa/80">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-cocoa">{formatPKR(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-bold text-forest">
                      {order.delivery_fee === 0 ? 'FREE' : formatPKR(order.delivery_fee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 font-heading text-base font-bold text-cocoa">
                    <span>Total</span>
                    <span className="text-lg text-forest">{formatPKR(order.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* In-place Write/Edit Review Modal */}
      {selectedProduct && (
        <WriteReviewModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedProduct(null);
          }}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          existingReview={selectedProduct.existingReview}
          onSuccess={loadOrderReviews}
        />
      )}
    </>
  );
};
