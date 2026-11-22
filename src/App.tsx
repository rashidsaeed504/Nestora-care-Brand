import React from 'react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { formatPKR, isValidPakistaniPhone } from '@/lib/format';

export const App: React.FC = () => {
  const samplePrice = 1250;
  const samplePhone = '03001234567';
  const isPhoneValid = isValidPakistaniPhone(samplePhone);

  const palette = [
    { name: 'cream', hex: brand.colors.cream, text: 'text-cocoa' },
    { name: 'sand', hex: brand.colors.sand, text: 'text-cocoa' },
    { name: 'peach', hex: brand.colors.peach, text: 'text-cocoa' },
    { name: 'peach-light', hex: brand.colors.peachLight, text: 'text-cocoa' },
    { name: 'sage', hex: brand.colors.sage, text: 'text-cocoa' },
    { name: 'sage-light', hex: brand.colors.sageLight, text: 'text-cocoa' },
    { name: 'forest', hex: brand.colors.forest, text: 'text-cream' },
    { name: 'cocoa', hex: brand.colors.cocoa, text: 'text-cream' },
  ];

  return (
    <main className="min-h-screen bg-cream px-4 py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        {/* Header with placeholder brand wordmark */}
        <header className="mb-8 flex flex-col items-center text-center">
          <img
            src={brand.logo.src}
            alt={brand.logo.alt}
            width={brand.logo.width}
            height={brand.logo.height}
            className="animate-soft-float mb-3 h-12 w-auto"
          />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-cocoa md:text-4xl">
            {brand.name}
          </h1>
          <p className="mt-2 text-base text-cocoa md:text-lg">{brand.tagline}</p>
          <div className="mt-3 inline-flex items-center rounded-pill bg-sage-light px-4 py-1.5 text-sm font-medium text-cocoa">
            {copy.common.sameDayBadge}
          </div>
        </header>

        {/* Phase 0 Status Card (Soft Cloud styling: colour block, no border, no gradient, no shadow) */}
        <section className="mb-6 rounded-4xl bg-sand p-6 md:p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-pill bg-forest px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
              Phase 0 Complete
            </span>
            <span className="text-xs text-cocoa/70">Vite + React + TS + Tailwind</span>
          </div>

          <h2 className="mt-4 font-heading text-2xl font-bold text-cocoa">
            Project Setup &amp; Token Verification
          </h2>
          <p className="mt-2 text-sm text-cocoa/80">
            Phase 0 setup is ready. All configuration, brand tokens, typography, PKR currency
            formatting, and folder structures are initialized and verified.
          </p>

          {/* Quick verification checks */}
          <div className="mt-6 space-y-2 text-sm text-cocoa">
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-2.5">
              <span className="font-medium">Market &amp; Delivery</span>
              <span>
                {brand.contact.city} ({brand.market.deliveryType})
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-2.5">
              <span className="font-medium">PKR Formatting Test</span>
              <span className="font-semibold text-forest">{formatPKR(samplePrice)}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-2.5">
              <span className="font-medium">Pakistani Mobile Check ({samplePhone})</span>
              <span className="font-semibold text-forest">
                {isPhoneValid ? 'Valid 03XXXXXXXXX' : 'Invalid'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-2.5">
              <span className="font-medium">Payment Method</span>
              <span>{copy.common.cashOnDelivery}</span>
            </div>
          </div>
        </section>

        {/* Design System "Soft Cloud" Color Tokens */}
        <section className="mb-6 rounded-4xl bg-peach-light p-6 md:p-8">
          <h2 className="font-heading text-xl font-bold text-cocoa">"Soft Cloud" Color Palette</h2>
          <p className="mt-1 text-xs text-cocoa/70">
            Adhering strictly to hard rules: zero borders, zero gradients, solid harmonious blocks.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {palette.map((item) => (
              <div
                key={item.name}
                style={{ backgroundColor: item.hex }}
                className={`flex h-24 flex-col justify-between rounded-3xl p-3.5 ${item.text}`}
              >
                <span className="text-xs font-bold uppercase tracking-wider">{item.name}</span>
                <span className="font-mono text-xs opacity-80">{item.hex}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Footer info */}
        <footer className="text-center text-xs text-cocoa/60">
          <p>{copy.footer.lahoreNotice}</p>
          <p className="mt-1">
            &copy; {new Date().getFullYear()} {brand.name}. {copy.footer.copyright}
          </p>
        </footer>
      </div>
    </main>
  );
};

export default App;
