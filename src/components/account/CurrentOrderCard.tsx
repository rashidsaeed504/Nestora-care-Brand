import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ArrowRight, Clock, MapPin } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import type { OrderWithItems } from '@/types/database';

export interface CurrentOrderCardProps {
  order: OrderWithItems;
}

const statusBadgeMap: Record<string, { label: string; bg: string; text: string }> = {
  new: { label: 'Order Placed', bg: 'bg-peach-light', text: 'text-cocoa' },
  confirmed: { label: 'Confirmed', bg: 'bg-sage-light', text: 'text-forest' },
  out_for_delivery: { label: 'Out for Delivery', bg: 'bg-forest', text: 'text-cream' },
};

export const CurrentOrderCard: React.FC<CurrentOrderCardProps> = ({ order }) => {
  const badge = statusBadgeMap[order.status] || {
    label: order.status,
    bg: 'bg-sand',
    text: 'text-cocoa',
  };

  const itemCount = order.order_items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mb-8 rounded-4xl bg-sand p-6 text-cocoa md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-peach-light text-forest">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading text-xs font-bold uppercase tracking-wider text-forest">
                Current Order in Progress
              </span>
              <span
                className={`rounded-pill px-3 py-0.5 text-xs font-bold ${badge.bg} ${badge.text}`}
              >
                {badge.label}
              </span>
            </div>
            <h2 className="font-heading text-xl font-bold text-cocoa md:text-2xl">
              Order #{order.order_number}
            </h2>
          </div>
        </div>

        <Link
          to={`/account/orders/${order.order_number}`}
          className="inline-flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-xs font-bold text-cream transition-colors hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
        >
          <span>Track Order Details</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-3xl bg-cream p-4 sm:grid-cols-3 text-xs text-cocoa">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-forest shrink-0" />
          <div>
            <div className="text-[11px] text-cocoa/60 font-semibold">Ordered</div>
            <div className="font-bold">
              {new Date(order.created_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 text-forest shrink-0" />
          <div>
            <div className="text-[11px] text-cocoa/60 font-semibold">Delivery Area</div>
            <div className="font-bold truncate">{order.area}, Lahore</div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 sm:pr-2">
          <div>
            <div className="text-[11px] text-cocoa/60 font-semibold">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </div>
            <div className="font-heading text-sm font-bold text-forest">
              {formatPKR(order.total)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
