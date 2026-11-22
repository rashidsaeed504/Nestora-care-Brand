import React, { useEffect, useState } from 'react';
import {
  Search,
  MessageCircle,
  Printer,
  ChevronRight,
  AlertCircle,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { formatPKR, formatPhoneDisplay, buildWhatsAppLink } from '@/lib/format';
import { getAdminOrders, updateOrderStatus, type OrderWithItems } from '@/admin/lib/adminApi';
import type { OrderStatus } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { DeliverySlipModal } from '@/admin/components/DeliverySlipModal';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [slipOrder, setSlipOrder] = useState<OrderWithItems | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setStatusError(null);
    try {
      const data = await getAdminOrders(statusFilter, search);
      setOrders(data);
      if (selectedOrder) {
        const refreshed = data.find((o) => o.id === selectedOrder.id);
        if (refreshed) setSelectedOrder(refreshed);
      }
    } catch (err: unknown) {
      setStatusError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingStatus(true);
    setStatusError(null);
    try {
      await updateOrderStatus(orderId, newStatus);
      // Update local state
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err: unknown) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Failed to update order status. Please verify permissions.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'new':
        return (
          <Pill variant="peach" size="xs">
            New Order
          </Pill>
        );
      case 'confirmed':
        return (
          <Pill variant="sand" size="xs">
            Confirmed
          </Pill>
        );
      case 'out_for_delivery':
        return (
          <Pill variant="sage" size="xs">
            Out for Delivery
          </Pill>
        );
      case 'delivered':
        return (
          <Pill variant="forest" size="xs">
            Delivered
          </Pill>
        );
      case 'cancelled':
        return (
          <Pill variant="peach" size="xs">
            Cancelled
          </Pill>
        );
    }
  };

  const isFinalStatus = (status: OrderStatus) => status === 'delivered' || status === 'cancelled';

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Lahore Dispatch Desk
          </span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">
            Orders ({orders.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 rounded-pill bg-sand px-4 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {statusError && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{statusError}</span>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        {/* Status Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-pill px-3.5 py-1.5 text-xs font-bold transition-transform active:scale-95 ${
                  statusFilter === st
                    ? 'bg-forest text-cream'
                    : 'bg-sand text-cocoa hover:bg-peach-light'
                }`}
              >
                {st === 'all'
                  ? 'All'
                  : st === 'out_for_delivery'
                    ? 'Out for Delivery'
                    : st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            )
          )}
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrders();
          }}
          className="relative w-full max-w-xs"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cocoa/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, area..."
            className="w-full rounded-2xl border-none bg-sand py-2 pl-9 pr-3 text-xs font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          />
        </form>
      </div>

      {/* Main Grid: Orders List & Detail View */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Orders List */}
        <div className="space-y-3 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <h2 className="mb-3 font-heading text-lg font-bold text-cocoa">Orders List</h2>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-3xl bg-cream/60" />
              ))}
            </div>
          ) : orders.length > 0 ? (
            <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
              {orders.map((order) => {
                const isSelected = selectedOrder?.id === order.id;
                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className={`flex cursor-pointer items-center justify-between rounded-3xl p-4 transition-all ${
                      isSelected ? 'bg-cream shadow-floating' : 'bg-cream/60 hover:bg-cream'
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-heading text-sm font-bold text-cocoa">
                          Order #{order.order_number}
                        </span>
                        {getStatusBadge(order.status)}
                        {order.user_id ? (
                          <span className="rounded-pill bg-sage-light px-2 py-0.5 text-[10px] font-bold text-forest">
                            Account
                          </span>
                        ) : (
                          <span className="rounded-pill bg-sand px-2 py-0.5 text-[10px] font-bold text-cocoa/70">
                            Guest
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs font-medium text-cocoa/75">
                        {order.customer_name} • {formatPhoneDisplay(order.phone)}
                      </p>
                      <p className="text-[11px] text-cocoa/50">
                        {order.area}, Lahore •{' '}
                        {new Date(order.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-heading text-sm font-bold text-forest">
                          {formatPKR(Number(order.total))}
                        </span>
                        <p className="text-[10px] font-bold uppercase text-cocoa/50">
                          {order.payment_method}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-cocoa/40" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-cocoa/60">
              No orders found matching this filter.
            </div>
          )}
        </div>

        {/* Right: Order Detail View & Actions */}
        <div className="rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          {selectedOrder ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cocoa/60">
                      Order Details
                    </span>
                    {selectedOrder.user_id ? (
                      <span className="rounded-pill bg-sage-light px-2.5 py-0.5 text-[10px] font-bold text-forest">
                        Customer Account
                      </span>
                    ) : (
                      <span className="rounded-pill bg-sand px-2.5 py-0.5 text-[10px] font-bold text-cocoa/70">
                        Guest Checkout
                      </span>
                    )}
                  </div>
                  <h2 className="font-heading text-2xl font-black text-forest">
                    Order #{selectedOrder.order_number}
                  </h2>
                  <p className="text-[11px] text-cocoa/70">
                    Placed: {new Date(selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* Status Timestamps */}
              <div className="rounded-3xl bg-cream p-4 text-xs text-cocoa">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa/70">
                  Status Timestamps
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-cocoa/60">Placed:</span>{' '}
                    <span className="font-semibold">
                      {new Date(selectedOrder.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="text-cocoa/60">Confirmed:</span>{' '}
                    <span className="font-semibold">
                      {selectedOrder.confirmed_at
                        ? new Date(selectedOrder.confirmed_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-cocoa/60">Out for Delivery:</span>{' '}
                    <span className="font-semibold">
                      {selectedOrder.out_for_delivery_at
                        ? new Date(selectedOrder.out_for_delivery_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-cocoa/60">
                      {selectedOrder.status === 'cancelled' ? 'Cancelled:' : 'Delivered:'}
                    </span>{' '}
                    <span className="font-semibold">
                      {selectedOrder.status === 'cancelled'
                        ? selectedOrder.cancelled_at
                          ? new Date(selectedOrder.cancelled_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'
                        : selectedOrder.delivered_at
                        ? new Date(selectedOrder.delivered_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Flow Transitions */}
              <div className="space-y-3 rounded-3xl bg-cream p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cocoa/70">
                  Update Delivery Status
                </span>

                {isFinalStatus(selectedOrder.status) ? (
                  <div className="rounded-2xl bg-sand p-3 text-xs font-semibold text-cocoa/80">
                    🔒 Status is final ({selectedOrder.status}). Further status changes are locked
                    by database policy.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Status Progress Actions */}
                    {selectedOrder.status === 'new' && (
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'confirmed')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Confirm Order</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                        >
                          <XCircle className="h-3.5 w-3.5 text-[#B33A3A]" />
                          <span>Cancel</span>
                        </Button>
                      </div>
                    )}

                    {selectedOrder.status === 'confirmed' && (
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'out_for_delivery')}
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Send Out for Delivery</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                        >
                          <XCircle className="h-3.5 w-3.5 text-[#B33A3A]" />
                          <span>Cancel</span>
                        </Button>
                      </div>
                    )}

                    {selectedOrder.status === 'out_for_delivery' && (
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'delivered')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark Delivered (Final)</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                        >
                          <XCircle className="h-3.5 w-3.5 text-[#B33A3A]" />
                          <span>Cancel</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Customer & Address Details */}
              <div className="space-y-2 rounded-3xl bg-cream p-4 text-xs">
                <div>
                  <span className="text-[10px] font-semibold uppercase text-cocoa/60">
                    Customer:
                  </span>
                  <p className="text-sm font-bold text-cocoa">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-cocoa/60">Phone:</span>
                  <p className="font-bold text-forest">{formatPhoneDisplay(selectedOrder.phone)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-cocoa/60">
                    Delivery Area:
                  </span>
                  <p className="font-medium text-cocoa">{selectedOrder.area}, Lahore</p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase text-cocoa/60">
                    Full Address:
                  </span>
                  <p className="font-medium text-cocoa">{selectedOrder.address}</p>
                </div>
                {selectedOrder.notes && (
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-cocoa/60">
                      Customer Notes:
                    </span>
                    <p className="italic text-cocoa/80">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="space-y-2 rounded-3xl bg-cream p-4 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cocoa/60">
                  Ordered Items
                </span>
                <div className="space-y-1.5 pt-1">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, idx) => (
                      <div key={item.id || idx} className="flex items-center justify-between">
                        <span className="max-w-[170px] truncate font-medium">
                          {item.product_name} × {item.quantity}
                        </span>
                        <span className="font-bold text-forest">
                          {formatPKR(Number(item.line_total || item.unit_price * item.quantity))}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-cocoa/60">No item lines found.</p>
                  )}
                </div>

                <div className="flex justify-between border-none pt-3 font-heading text-sm font-bold text-cocoa">
                  <span>Total Amount (Cash):</span>
                  <span className="text-base text-forest">
                    {formatPKR(Number(selectedOrder.total))}
                  </span>
                </div>
              </div>

              {/* Actions: WhatsApp & Printable Delivery Slip */}
              <div className="space-y-2">
                <Button
                  href={buildWhatsAppLink(
                    selectedOrder.phone,
                    `Hi ${selectedOrder.customer_name}, this is Nestora care team regarding your order #${selectedOrder.order_number}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="md"
                  fullWidth
                  icon={<MessageCircle className="h-4 w-4" />}
                >
                  <span>Message Customer on WhatsApp</span>
                </Button>

                <Button
                  variant="sand"
                  size="md"
                  fullWidth
                  onClick={() => setSlipOrder(selectedOrder)}
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Delivery Slip</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-cocoa/60">
              Select an order from the list to view delivery details, update status, message on
              WhatsApp, or print delivery slips.
            </div>
          )}
        </div>
      </div>

      {/* Printable Delivery Slip Modal */}
      {slipOrder && <DeliverySlipModal order={slipOrder} onClose={() => setSlipOrder(null)} />}
    </div>
  );
};
