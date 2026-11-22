import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, AlertTriangle, ArrowRight, TrendingUp, Plus, Star } from 'lucide-react';
import { formatPKR, formatPhoneDisplay } from '@/lib/format';
import { getDashboardStats, type DashboardStats } from '@/admin/lib/adminApi';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.warn('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-48 rounded-2xl bg-sand/60" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-36 rounded-4xl bg-sand/60" />
          <div className="h-36 rounded-4xl bg-sand/60" />
          <div className="h-36 rounded-4xl bg-sand/60" />
          <div className="h-36 rounded-4xl bg-sand/60" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Lahore Local Dispatch
          </span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">Store Overview</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            to="/admin/products/new"
            variant="primary"
            size="md"
            icon={<Plus className="h-4 w-4" />}
          >
            <span>Add Product</span>
          </Button>
          <Button
            to="/admin/orders"
            variant="secondary"
            size="md"
            icon={<ArrowRight className="h-4 w-4" />}
          >
            <span>View Orders</span>
          </Button>
        </div>
      </div>

      {/* Metric Cards (Soft Cloud styling: solid color blocks, zero borders, zero gradients) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Today's Orders */}
        <div className="flex flex-col justify-between rounded-4xl bg-sand p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Today's Orders
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-heading text-3xl font-black text-forest">
              {stats?.todayOrdersCount || 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-cocoa/75">
              Revenue: {formatPKR(stats?.todayRevenue || 0)}
            </p>
          </div>
        </div>

        {/* Card 2: New Orders Waiting */}
        <div className="flex flex-col justify-between rounded-4xl bg-peach-light p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
              New Orders Waiting
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-heading text-3xl font-black text-forest">
              {stats?.pendingOrdersCount || 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-cocoa/75">
              Awaiting same-day confirmation
            </p>
          </div>
        </div>

        {/* Card 3: New Reviews (7d) */}
        <Link
          to="/admin/reviews"
          className="flex flex-col justify-between rounded-4xl bg-peach-light/60 p-6 transition-transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
              New Reviews (7d)
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <Star className="h-5 w-5 fill-forest text-forest" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-heading text-3xl font-black text-forest">
              {stats?.newReviewsCount || 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-cocoa/75">
              Customer feedback this week
            </p>
          </div>
        </Link>

        {/* Card 4: Low-Stock Products */}
        <div className="flex flex-col justify-between rounded-4xl bg-sage-light p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Low Stock Alert
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="font-heading text-3xl font-black text-forest">
              {stats?.lowStockProducts.length || 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-cocoa/75">
              Essentials with &le; 5 units remaining
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Recent Orders & Low Stock Details */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Recent Orders List */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-cocoa">Recent Customer Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-forest hover:underline">
              All Orders →
            </Link>
          </div>

          {stats && stats.recentOrders.length > 0 ? (
            <div className="space-y-3">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-3xl bg-cream/70 p-4 transition-colors hover:bg-cream"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-sm font-bold text-cocoa">
                        Order #{order.order_number}
                      </span>
                      <Pill variant={order.status === 'delivered' ? 'forest' : 'peach'} size="xs">
                        {order.status}
                      </Pill>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-cocoa/70">
                      {order.customer_name} • {formatPhoneDisplay(order.phone)} • {order.area}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-heading text-sm font-bold text-forest">
                      {formatPKR(Number(order.total))}
                    </span>
                    <p className="text-[10px] text-cocoa/50">
                      {new Date(order.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-cream/50 p-8 text-center text-xs text-cocoa/70">
              No orders placed yet. Orders from storefront checkout will appear here.
            </div>
          )}
        </div>

        {/* Low Stock List */}
        <div className="space-y-4 rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-cocoa">Low Stock Essentials</h2>
            <Link to="/admin/products" className="text-xs font-bold text-forest hover:underline">
              Products →
            </Link>
          </div>

          {stats && stats.lowStockProducts.length > 0 ? (
            <div className="space-y-2.5">
              {stats.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl bg-cream/80 p-3 text-xs"
                >
                  <span className="max-w-[180px] truncate font-bold text-cocoa">{p.name}</span>
                  <span
                    className={`rounded-pill px-2.5 py-0.5 font-bold ${
                      p.stock === 0 ? 'bg-[#F8D7DA] text-[#721C24]' : 'bg-peach text-cocoa'
                    }`}
                  >
                    {p.stock} in stock
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-cream/50 p-8 text-center text-xs text-cocoa/70">
              All active essentials have adequate stock ($\gt 5$ units).
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
