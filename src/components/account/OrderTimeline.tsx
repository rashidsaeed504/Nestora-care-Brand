import React from 'react';
import { CheckCircle2, Clock, Truck, PackageCheck, XCircle } from 'lucide-react';
import type { OrderRow } from '@/types/database';

export interface OrderTimelineProps {
  order: OrderRow;
}

function formatTime(isoString: string | null): string | null {
  if (!isoString) return null;
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return null;
  }
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ order }) => {
  const isCancelled = order.status === 'cancelled';

  if (isCancelled) {
    const cancelledTime = formatTime(order.cancelled_at || order.updated_at);
    return (
      <div className="rounded-3xl bg-[#F8D7DA]/40 p-6 text-cocoa">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8D7DA] text-[#721C24]">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#721C24]">Order Cancelled</h3>
            {cancelledTime && (
              <p className="mt-0.5 text-xs text-[#721C24]/80">Cancelled on {cancelledTime}</p>
            )}
            <p className="mt-1 text-xs text-cocoa/75">
              This order was cancelled. Any reserved stock has been safely returned to inventory.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Progressive steps
  const steps = [
    {
      key: 'new',
      label: 'Order Placed',
      description: 'Received by our care team',
      timestamp: formatTime(order.created_at),
      icon: Clock,
      isReached: true,
      isActive: order.status === 'new',
    },
    {
      key: 'confirmed',
      label: 'Confirmed',
      description: 'Packed & prepared for dispatch',
      timestamp: formatTime(order.confirmed_at),
      icon: CheckCircle2,
      isReached: ['confirmed', 'out_for_delivery', 'delivered'].includes(order.status),
      isActive: order.status === 'confirmed',
    },
    {
      key: 'out_for_delivery',
      label: 'Out for Delivery',
      description: 'Hand-carried by Lahore team',
      timestamp: formatTime(order.out_for_delivery_at),
      icon: Truck,
      isReached: ['out_for_delivery', 'delivered'].includes(order.status),
      isActive: order.status === 'out_for_delivery',
    },
    {
      key: 'delivered',
      label: 'Delivered',
      description: 'Safely placed at your door',
      timestamp: formatTime(order.delivered_at),
      icon: PackageCheck,
      isReached: order.status === 'delivered',
      isActive: order.status === 'delivered',
    },
  ];

  return (
    <div className="rounded-3xl bg-cream p-6 md:p-8">
      <h3 className="mb-6 font-heading text-lg font-bold text-cocoa">Delivery Timeline</h3>

      {/* Stepper container */}
      <div className="relative">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = step.isReached && !step.isActive;
            const isCurrent = step.isActive;

            return (
              <div key={step.key} className="flex flex-col items-start sm:items-center text-left sm:text-center">
                {/* Icon Circle */}
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                    isCompleted
                      ? 'bg-sage-light text-forest'
                      : isCurrent
                        ? 'bg-forest text-cream ring-4 ring-forest/20'
                        : 'bg-sand text-cocoa/40'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </div>

                {/* Text info */}
                <div className="mt-3">
                  <div
                    className={`font-heading text-sm font-bold ${
                      isCurrent
                        ? 'text-forest'
                        : isCompleted
                          ? 'text-cocoa'
                          : 'text-cocoa/50'
                    }`}
                  >
                    {step.label}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-tight text-cocoa/70">
                    {step.description}
                  </p>
                  {step.timestamp && (
                    <span className="mt-1.5 inline-block rounded-pill bg-sand/70 px-2.5 py-0.5 text-[10px] font-bold text-cocoa/80">
                      {step.timestamp}
                    </span>
                  )}
                </div>

                {/* Connecting line on desktop */}
                {idx < steps.length - 1 && (
                  <div
                    className="hidden sm:block absolute top-6 -z-10 h-0.5 bg-sand"
                    style={{
                      left: `${(idx * 2 + 1) * 12.5}%`,
                      width: '25%',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
