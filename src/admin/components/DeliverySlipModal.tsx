import React from 'react';
import { X, Printer } from 'lucide-react';
import { brand } from '@/config/brand';
import { formatPKR, formatPhoneDisplay } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import type { OrderWithItems } from '@/admin/lib/adminApi';

export interface DeliverySlipModalProps {
  order: OrderWithItems;
  onClose: () => void;
}

export const DeliverySlipModal: React.FC<DeliverySlipModalProps> = ({ order, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/50 p-4 print:bg-white print:p-0">
      {/* Modal Card */}
      <div className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-4xl bg-cream p-6 shadow-floating md:p-8 print:m-0 print:max-h-none print:w-full print:p-8 print:shadow-none">
        {/* Actions Bar (hidden on print) */}
        <div className="mb-6 flex items-center justify-between print:hidden">
          <span className="rounded-pill bg-sage-light px-3.5 py-1 text-xs font-bold text-cocoa">
            Printable Delivery Slip
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              leadingIcon={<Printer className="h-4 w-4" />}
            >
              Print Slip
            </Button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-2xl bg-sand p-2 text-cocoa hover:bg-peach-light"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* =================================================================
            DELIVERY SLIP PRINTABLE SHEET
            ================================================================= */}
        <div className="space-y-6 text-cocoa">
          {/* Header */}
          <div className="flex items-start justify-between border-b-0 pb-4">
            <div>
              <h1 className="font-heading text-2xl font-black tracking-tight text-cocoa">
                {brand.name}
              </h1>
              <p className="text-xs text-cocoa/75">
                {brand.tagline} • {brand.contact.city}
              </p>
              <p className="text-xs text-cocoa/75">Care Helpline: {brand.contact.defaultPhone}</p>
            </div>

            <div className="text-right">
              <span className="inline-block rounded-pill bg-forest px-3 py-1 font-heading text-sm font-bold text-cream">
                ORDER #{order.order_number}
              </span>
              <p className="mt-1 text-xs text-cocoa/70">
                Date: {new Date(order.created_at).toLocaleDateString()}
              </p>
              <p className="text-xs font-bold text-forest">Same-Day Local Delivery (Lahore)</p>
            </div>
          </div>

          {/* Customer & Address Details */}
          <div className="space-y-2 rounded-3xl bg-sand p-5 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-cocoa/60">
                  Customer Name
                </span>
                <p className="font-heading text-sm font-bold text-cocoa">{order.customer_name}</p>
              </div>

              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-cocoa/60">
                  Contact Phone
                </span>
                <p className="font-heading text-sm font-bold text-forest">
                  {formatPhoneDisplay(order.phone)}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-cocoa/60">
                Delivery Area &amp; Address
              </span>
              <p className="text-sm font-medium text-cocoa">
                {order.address}, <span className="font-bold">{order.area}</span>, Lahore
              </p>
            </div>

            {order.notes && (
              <div className="pt-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-cocoa/60">
                  Delivery Instructions
                </span>
                <p className="italic text-cocoa/85">{order.notes}</p>
              </div>
            )}
          </div>

          {/* Order Items Table */}
          <div className="space-y-3 rounded-3xl bg-peach-light/50 p-5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Parcel Contents
            </h3>

            <div className="space-y-2">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="flex items-center justify-between py-1.5 text-xs"
                  >
                    <div className="flex-1 pr-4">
                      <span className="font-bold text-cocoa">{item.product_name}</span>
                    </div>
                    <div className="w-12 text-center font-semibold text-cocoa/70">
                      × {item.quantity}
                    </div>
                    <div className="w-20 text-right font-bold text-cocoa">
                      {formatPKR(Number(item.line_total || item.unit_price * item.quantity))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-cocoa/60">No item details recorded.</p>
              )}
            </div>

            {/* Financials Breakdown */}
            <div className="space-y-1.5 border-none pt-4 text-xs">
              <div className="flex justify-between text-cocoa/75">
                <span>Subtotal:</span>
                <span className="font-semibold">{formatPKR(Number(order.subtotal))}</span>
              </div>
              <div className="flex justify-between text-cocoa/75">
                <span>Delivery Fee:</span>
                <span className="font-semibold">
                  {Number(order.delivery_fee) === 0
                    ? 'FREE'
                    : formatPKR(Number(order.delivery_fee))}
                </span>
              </div>
              <div className="flex justify-between border-none pt-2 font-heading text-base font-black text-cocoa">
                <span>Total Cash to Collect:</span>
                <span className="text-lg text-forest">{formatPKR(Number(order.total))}</span>
              </div>
            </div>
          </div>

          {/* Cash On Delivery Signature Slip */}
          <div className="space-y-3 rounded-3xl bg-sand p-4 text-[11px] text-cocoa/80">
            <div className="flex items-center justify-between font-bold text-cocoa">
              <span>Payment Method: CASH ON DELIVERY</span>
              <span>Amount: {formatPKR(Number(order.total))}</span>
            </div>
            <p>
              Please inspect packaging before paying. Packages are hand-delivered directly by
              Nestora local delivery team.
            </p>
            <div className="flex justify-between gap-8 pt-4">
              <div className="w-1/2 border-b-2 border-cocoa/20 pt-6 text-[10px] text-cocoa/60">
                Customer Signature on Receipt
              </div>
              <div className="w-1/2 border-b-2 border-cocoa/20 pt-6 text-right text-[10px] text-cocoa/60">
                Delivered By (Team Member)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
