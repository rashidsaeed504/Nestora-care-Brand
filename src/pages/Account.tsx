import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Package,
  LogOut,
  MapPin,
  Phone,
  CheckCircle2,
  AlertCircle,
  Truck,
  ArrowRight,
  Star,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { useCustomerOrders } from '@/hooks/useCustomerOrders';
import { CurrentOrderCard } from '@/components/account/CurrentOrderCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

export const Account: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile, activeOrdersCount, pendingReviewsCount, updateProfile, signOut } = useCustomerAuth();
  const { activeOrder, orders, isLoading: ordersLoading } = useCustomerOrders(1, 5);

  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>('profile');

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setArea(profile.area || '');
      setAddress(profile.address || '');
    } else if (user?.user_metadata) {
      setFullName(user.user_metadata.full_name || '');
      setPhone(user.user_metadata.phone || '');
    }
  }, [profile, user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    const result = await updateProfile({
      full_name: fullName.trim() || null,
      phone: phone.trim() || null,
      area: area.trim() || null,
      address: address.trim() || null,
    });

    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } else {
      setSaveError(result.error || 'Failed to update profile. Please try again.');
    }
    setIsSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <>
      <SEOHead
        title="My Account"
        description={`Manage your ${brand.name} profile, delivery details, and orders.`}
        canonicalUrl="/account"
      />

      <div className="bg-cream py-10 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          {/* Header Banner */}
          <div className="mb-8 rounded-4xl bg-sand p-6 text-cocoa md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-forest text-cream">
                  <User className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-heading text-2xl font-bold text-cocoa md:text-3xl">
                      {fullName || user?.email?.split('@')[0] || 'My Account'}
                    </h1>
                    <span className="rounded-pill bg-sage-light px-2.5 py-0.5 text-[11px] font-bold text-forest">
                      Customer
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-cocoa/75">{user?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  icon={<LogOut className="h-4 w-4" />}
                >
                  <span>Sign Out</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Current Order Card at the top of /account (if any active order) */}
          {activeOrder && <CurrentOrderCard order={activeOrder} />}

          {/* Navigation Tabs (Soft Cloud solid pill styling) */}
          <div className="mb-6 flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 rounded-pill px-5 py-2.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
                activeTab === 'profile'
                  ? 'bg-forest text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Profile &amp; Delivery Address</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 rounded-pill px-5 py-2.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
                activeTab === 'orders'
                  ? 'bg-forest text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Orders</span>
              {activeOrdersCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            <Link
              to="/account/reviews"
              className="flex items-center gap-2 rounded-pill bg-sand px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Star className="h-4 w-4" />
              <span>Reviews</span>
              {pendingReviewsCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {pendingReviewsCount}
                </span>
              )}
            </Link>
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' && (
            <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8">
              <div className="mb-6">
                <h2 className="font-heading text-lg font-bold text-cocoa">
                  Delivery Profile
                </h2>
                <p className="mt-0.5 text-xs text-cocoa/75">
                  Save your address to speed up checkout on your future orders across Lahore.
                </p>
              </div>

              {saveSuccess && (
                <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-sage-light p-3.5 text-xs font-semibold text-forest">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Your profile details have been saved successfully.</span>
                </div>
              )}

              {saveError && (
                <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-xl">
                <Input
                  label="Full Name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  startIcon={<User className="h-4 w-4" />}
                  required
                />

                <Input
                  label="Mobile Phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03001234567"
                  hint="11 digits starting with 03"
                  startIcon={<Phone className="h-4 w-4" />}
                />

                <Input
                  label="Area / Neighborhood in Lahore"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Gulberg III, DHA Phase 5, Model Town"
                  startIcon={<MapPin className="h-4 w-4" />}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-cocoa">
                    Complete Street Address
                  </label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat number, Street, Landmark"
                    className="w-full rounded-2xl border-none bg-cream px-4 py-3 text-xs text-cocoa placeholder:text-cocoa/40 focus:bg-cream focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    type="submit"
                    disabled={isSaving}
                  >
                    <span>{isSaving ? 'Saving Changes...' : 'Save Profile Details'}</span>
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Active Orders Summary Card */}
              <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-peach-light text-forest">
                      <Truck className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-heading text-lg font-bold text-cocoa">
                        Active Orders ({activeOrdersCount})
                      </h2>
                      <p className="text-xs text-cocoa/75">
                        {activeOrdersCount > 0
                          ? `You have ${activeOrdersCount} order${activeOrdersCount > 1 ? 's' : ''} currently in progress.`
                          : 'No active orders in progress right now.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button to="/account/orders" variant="primary" size="sm" icon={<Package className="h-4 w-4" />}>
                      <span>View All Orders</span>
                    </Button>
                    <Button to="/track-order" variant="secondary" size="sm">
                      <span>Look Up by Number</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Recent Orders List Preview */}
              <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold text-cocoa">Recent Orders</h3>
                  <Link
                    to="/account/orders"
                    className="flex items-center gap-1 text-xs font-bold text-forest transition-colors hover:underline"
                  >
                    <span>Full History</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="py-8 text-center text-xs text-cocoa/60">Loading recent orders...</div>
                ) : orders.length === 0 ? (
                  <div className="rounded-3xl bg-cream/60 p-6 text-center text-xs text-cocoa/75">
                    No orders placed yet with this account.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 3).map((ord) => (
                      <Link
                        key={ord.id}
                        to={`/account/orders/${ord.order_number}`}
                        className="flex items-center justify-between rounded-3xl bg-cream p-4 text-xs text-cocoa transition-colors hover:bg-peach-light/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        <div className="space-y-0.5">
                          <span className="font-heading text-sm font-bold">Order #{ord.order_number}</span>
                          <div className="text-[11px] text-cocoa/60">
                            {new Date(ord.created_at).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-heading text-sm font-bold text-forest">
                            {formatPKR(ord.total)}
                          </span>
                          <ArrowRight className="h-4 w-4 text-cocoa/50" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
