import React from 'react';
import { ShoppingBag, ClipboardCheck, Truck, Wallet } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { CloudDivider } from '@/components/ui/CloudDivider';

const STEP_ICONS = [ShoppingBag, ClipboardCheck, Truck, Wallet];

const MOBILE_CARD_SURFACES = [
  'bg-sage-light/85',
  'bg-peach-light',
  'bg-sand',
  'bg-peach/65',
];

export const HowItWorksSection: React.FC = () => {
  return (
    <section className="relative bg-cream pb-16 pt-10 md:pb-32 md:pt-16">
      {/* Seamless Cloud Divider from sand section above */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-7 max-w-2xl text-center md:mb-16">
          <span className="text-[11px] font-bold uppercase tracking-wider text-forest md:text-xs">
            {homeConfig.howItWorks.badge}
          </span>
          <h2 className="mt-1 font-heading text-[1.7rem] font-extrabold leading-tight text-cocoa sm:text-4xl md:text-5xl">
            {homeConfig.howItWorks.heading}
          </h2>
          <p className="mt-1.5 text-xs text-cocoa/80 sm:text-base md:mt-2">
            {homeConfig.howItWorks.subtext}
          </p>
        </div>

        {/* ===================================================================
            MOBILE VIEW (< md): Compact 2x2 Pastel Bento Grid (all 4 steps in view)
            =================================================================== */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {homeConfig.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length];
            const surfaceClass = MOBILE_CARD_SURFACES[index % MOBILE_CARD_SURFACES.length];

            return (
              <div
                key={step.step}
                className={`flex flex-col justify-between rounded-3xl p-4 text-left ${surfaceClass}`}
              >
                <div>
                  {/* Top Row: Step pill + Soft Cream Icon */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center rounded-pill bg-forest px-2.5 py-0.5 font-body text-[11px] font-extrabold text-cream">
                      0{step.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cream/90 text-forest">
                      <Icon className="h-4 w-4 stroke-[2]" />
                    </div>
                  </div>

                  {/* Step Title & Concise Copy */}
                  <h3 className="mt-3.5 font-heading text-[15px] font-bold leading-snug text-cocoa">
                    {step.title}
                  </h3>
                  <p className="mt-1 font-body text-[11.5px] leading-snug text-cocoa/80">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ===================================================================
            DESKTOP VIEW (md+): 4-Column Horizontal Steps with Connectors
            =================================================================== */}
        <div className="relative hidden grid-cols-2 gap-6 md:grid lg:grid-cols-4">
          {homeConfig.howItWorks.steps.map((step, index) => {
            const bgClass =
              step.bgColor === 'peach-light'
                ? 'bg-peach-light'
                : step.bgColor === 'sage-light'
                  ? 'bg-sage-light'
                  : step.bgColor === 'sand'
                    ? 'bg-sand'
                    : 'bg-peach-light/60';

            return (
              <div
                key={step.step}
                className="relative flex flex-col items-center rounded-4xl bg-sand/55 p-8 text-center transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Large Soft Numeral on Blob */}
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-3xl ${bgClass}`}
                >
                  <span className="font-heading text-2xl font-black text-forest">
                    {step.step}
                  </span>
                </div>

                {/* Step Content */}
                <h3 className="mt-5 font-heading text-lg font-bold text-cocoa sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-cocoa/80 sm:text-sm">
                  {step.description}
                </p>

                {/* Soft Curved Connector shape for desktop (between steps 1-2, 2-3, 3-4) */}
                {index < 3 && (
                  <div
                    className="pointer-events-none absolute -right-4 top-14 hidden text-forest/25 lg:block"
                    aria-hidden="true"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 12H19M19 12L13 6M19 12L13 18"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
