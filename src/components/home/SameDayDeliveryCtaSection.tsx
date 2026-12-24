import React, { useState } from 'react';
import { ArrowRight, MapPin, CheckCircle2, X } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { Button } from '@/components/ui/Button';
import { CloudShape, MoonShape } from '@/components/ui/DecorativeShapes';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { formatPKR, formatCutoffTime } from '@/lib/format';
import type { SettingsRow } from '@/types/database';

interface SameDayDeliveryCtaSectionProps {
  settings: SettingsRow | null;
}

export const SameDayDeliveryCtaSection: React.FC<SameDayDeliveryCtaSectionProps> = ({ settings }) => {
  const [showAreaModal, setShowAreaModal] = useState(false);

  // Parse cut-off time from settings (default 18:00)
  const rawCutoff = settings?.same_day_cutoff || '18:00';
  const cutoffTime = formatCutoffTime(rawCutoff);

  // Check if current Pakistan time (UTC+5) is before cutoff
  const now = new Date();
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const pakHours = (utcHours + 5) % 24;
  const [cutoffH, cutoffM] = rawCutoff.split(':').map((v) => parseInt(v, 10) || 0);
  const isBeforeCutoff = pakHours < cutoffH || (pakHours === cutoffH && utcMinutes < cutoffM);

  const subtext = isBeforeCutoff
    ? homeConfig.deliveryCta.subtextBeforeCutoff.replace('{cutoff}', cutoffTime)
    : homeConfig.deliveryCta.subtextAfterCutoff.replace('{cutoff}', cutoffTime);

  // Delivery fee text from settings (consistent defaults with CartPage/Checkout)
  const deliveryFee =
    settings?.delivery_fee !== undefined && settings?.delivery_fee !== null
      ? Number(settings.delivery_fee)
      : 150;
  const freeThreshold =
    settings?.free_delivery_above !== undefined && settings?.free_delivery_above !== null
      ? Number(settings.free_delivery_above)
      : 3000;

  let feeText = `Delivery ${formatPKR(deliveryFee)}`;
  if (deliveryFee === 0) {
    feeText = 'Free delivery across Lahore';
  } else if (freeThreshold > 0) {
    feeText = `Delivery ${formatPKR(deliveryFee)} · Free delivery above ${formatPKR(freeThreshold)}`;
  }

  return (
    <section className="relative bg-forest pb-24 pt-14 text-cream md:pb-32 md:pt-20">
      {/* Seamless Cloud Divider from previous section */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#4E6B4F" position="bottom" variant="clouds" />
      </div>

      {/* Inner overflow-hidden wrapper strictly for decorative shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-8 top-12 opacity-25 md:opacity-35">
          <CloudShape size={120} fill="#FBF4EA" />
        </div>
        <div className="absolute right-8 top-8 opacity-35">
          <MoonShape size={64} fill="#FBF4EA" />
        </div>
        <div className="absolute bottom-14 right-16 hidden opacity-20 md:block">
          <CloudShape size={90} fill="#FBE3D2" />
        </div>
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center md:px-8">
        {/* Delivery Fee & Lahore Badge */}
        <div className="mb-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-pill bg-cream/15 px-4 py-1.5 text-xs font-bold text-cream sm:text-sm">
          <MapPin className="h-4 w-4 text-peach-light" />
          <span>{feeText}</span>
        </div>

        {/* Main Heading: explicit text-cream so base h2 cocoa rule never overrides */}
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-cream sm:text-4xl md:text-5xl">
          {homeConfig.deliveryCta.heading}
        </h2>

        {/* Dynamic Subtext */}
        <p className="mx-auto mt-4 max-w-2xl font-body text-base leading-relaxed text-cream/90 sm:text-lg">
          {subtext}
        </p>

        {/* Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            to="/shop"
            variant="secondary"
            size="lg"
            className="w-full !bg-peach !text-cocoa hover:!bg-cream sm:w-auto"
            trailingIcon={<ArrowRight className="h-4 w-4" />}
          >
            {homeConfig.deliveryCta.primaryCta}
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => setShowAreaModal((prev) => !prev)}
            className="w-full !bg-cream/15 !text-cream hover:!bg-cream/25 sm:w-auto"
            leadingIcon={<MapPin className="h-4 w-4" />}
          >
            {homeConfig.deliveryCta.secondaryCta}
          </Button>
        </div>

        {/* Delivery Area Note */}
        {showAreaModal && (
          <div className="mt-6 inline-flex max-w-md items-center justify-between gap-3 rounded-3xl bg-cream p-4 text-left text-xs font-medium text-cocoa shadow-floating sm:text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <span>{homeConfig.deliveryCta.deliveryAreaNote}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAreaModal(false)}
              aria-label="Close delivery area note"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-cocoa/60 hover:bg-sand hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
