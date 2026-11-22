import React, { useEffect, useState } from 'react';
import { Save, Check, AlertCircle, Store, Clock, Phone } from 'lucide-react';
import { getAdminSettings, updateAdminSettings } from '@/admin/lib/adminApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [storeOpen, setStoreOpen] = useState(true);
  const [sameDayCutoff, setSameDayCutoff] = useState('18:00');
  const [deliveryFee, setDeliveryFee] = useState('150');
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState('3000');
  const [whatsappNumber, setWhatsappNumber] = useState('923001234567');

  useEffect(() => {
    async function fetchSettings() {
      try {
        const s = await getAdminSettings();
        if (s) {
          setStoreOpen(s.store_open);
          setSameDayCutoff(s.same_day_cutoff.slice(0, 5));
          setDeliveryFee(String(s.delivery_fee));
          setFreeDeliveryAbove(s.free_delivery_above ? String(s.free_delivery_above) : '');
          setWhatsappNumber(s.whatsapp_number || '');
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load store settings');
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const numericFee = parseFloat(deliveryFee);
      const numericThreshold = freeDeliveryAbove ? parseFloat(freeDeliveryAbove) : null;

      await updateAdminSettings({
        store_open: storeOpen,
        same_day_cutoff: sameDayCutoff,
        delivery_fee: isNaN(numericFee) ? 0 : Math.max(0, numericFee),
        free_delivery_above:
          numericThreshold !== null && !isNaN(numericThreshold)
            ? Math.max(0, numericThreshold)
            : null,
        whatsapp_number: whatsappNumber.trim() || null,
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm font-bold text-cocoa">Loading store settings...</div>
    );
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-forest">
          Store Operations
        </span>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">Store Settings</h1>
        <p className="mt-1 text-sm text-cocoa/75">
          Configure Lahore delivery cutoffs, delivery rates, and customer support channels.
        </p>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-sage-light p-4 text-xs font-bold text-cocoa">
          <Check className="h-4 w-4 text-forest" />
          <span>Store settings saved successfully!</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Open/Closed Toggle */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-cocoa">
                  Store Status (Accepting Orders)
                </h3>
                <p className="text-xs text-cocoa/70">
                  When closed, the checkout rejects new orders via the database trigger.
                </p>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={storeOpen}
                onChange={(e) => setStoreOpen(e.target.checked)}
                className="peer sr-only"
              />
              <div className="peer h-6 w-12 rounded-full bg-cream after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-none after:bg-cocoa after:transition-all after:content-[''] peer-checked:bg-forest peer-checked:after:translate-x-full peer-checked:after:border-white peer-checked:after:bg-cream peer-focus:outline-none" />
            </label>
          </div>
        </div>

        {/* Delivery & Cut-off Settings */}
        <div className="space-y-5 rounded-4xl bg-sand p-6 md:p-8">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-cocoa">
                Same-Day Lahore Delivery &amp; Cut-off
              </h3>
              <p className="text-xs text-cocoa/70">
                Determines when same-day delivery stops and next-day begins.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Same-Day Cut-off Time"
              type="time"
              value={sameDayCutoff}
              onChange={(e) => setSameDayCutoff(e.target.value)}
              hint="e.g. 18:00 (6:00 PM)"
              required
            />

            <Input
              label="Standard Delivery Fee (Rs.)"
              type="number"
              step="1"
              min="0"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              placeholder="150"
              required
            />

            <Input
              label="Free Delivery Above (Rs.)"
              type="number"
              step="1"
              min="0"
              value={freeDeliveryAbove}
              onChange={(e) => setFreeDeliveryAbove(e.target.value)}
              placeholder="3000"
              hint="Leave blank if no free delivery threshold"
            />
          </div>
        </div>

        {/* WhatsApp & Support Number */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-cocoa">
                Support WhatsApp Number
              </h3>
              <p className="text-xs text-cocoa/70">
                Number used for order confirmations and floating customer inquiry strips.
              </p>
            </div>
          </div>

          <Input
            label="WhatsApp Number (International format without '+')"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="923001234567"
            hint="Must start with 92 followed by 10 digits (e.g. 923001234567)"
          />
        </div>

        <div className="pt-2">
          <Button variant="primary" size="lg" type="submit" disabled={submitting}>
            <Save className="h-4 w-4" />
            <span>{submitting ? 'Saving Settings...' : 'Save Settings'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
