import React from 'react';
import { Truck, ShieldCheck, Heart, MessageCircle, Feather, Headphones } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { CloudDivider } from '@/components/ui/CloudDivider';

const MOBILE_CLOUD_BADGES = [
  {
    id: 'm1',
    label: 'Gentle Everyday Essentials',
    fill: '#D5E0CF',
    icon: <Feather className="h-4 w-4 text-forest" />,
  },
  {
    id: 'm2',
    label: 'Carefully Selected Products',
    fill: '#FBE3D2',
    icon: <ShieldCheck className="h-4 w-4 text-cocoa" />,
  },
  {
    id: 'm3',
    label: 'Hand-Delivered Across Lahore',
    fill: '#FBE3D2',
    icon: <Truck className="h-4 w-4 text-cocoa" />,
  },
  {
    id: 'm4',
    label: 'Friendly WhatsApp Support',
    fill: '#D5E0CF',
    icon: <Headphones className="h-4 w-4 text-forest" />,
  },
];

export const PromiseSection: React.FC = () => {
  const getShapeClasses = (shape: string) => {
    switch (shape) {
      case 'arch-top':
        return 'rounded-t-[3.5rem] rounded-b-3xl';
      case 'arch-bottom':
        return 'rounded-t-3xl rounded-b-[3.5rem]';
      case 'blob':
        return 'rounded-4xl';
      case 'pill':
        return 'rounded-tl-[3.25rem] rounded-br-[3.25rem] rounded-tr-3xl rounded-bl-3xl';
      default:
        return 'rounded-3xl';
    }
  };

  const getBgClasses = (bgColor: string) => {
    switch (bgColor) {
      case 'sage-light':
        return 'bg-sage-light text-cocoa';
      case 'peach-light':
        return 'bg-peach-light text-cocoa';
      case 'sand':
        return 'bg-cream text-cocoa';
      case 'cream':
        return 'bg-peach text-cocoa';
      default:
        return 'bg-cream text-cocoa';
    }
  };

  const getTrustIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Truck className="h-7 w-7 text-forest" />;
      case 1:
        return <ShieldCheck className="h-7 w-7 text-forest" />;
      case 2:
        return <Heart className="h-7 w-7 text-forest" />;
      case 3:
        return <MessageCircle className="h-7 w-7 text-forest" />;
      default:
        return <Heart className="h-7 w-7 text-forest" />;
    }
  };

  return (
    <>
      {/* =====================================================================
          MOBILE VIEW (< md): 4 Soft Cloud-Shaped Badges in a single row
          ===================================================================== */}
      <section className="bg-cream px-3 pb-10 pt-3 md:hidden" aria-label="The Nestora Promise">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5">
          {MOBILE_CLOUD_BADGES.map((item) => (
            <div
              key={item.id}
              className="relative flex min-h-[82px] flex-col items-center justify-center px-1.5 pb-2 pt-3 text-center"
            >
              {/* Soft Flat Cloud Shape Backdrop */}
              <svg
                viewBox="0 0 120 92"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M16 86C7 86 2 79 2 70C2 62 7 56 14 54C13 42 22 32 34 32C37 32 40 33 43 34C48 24 58 18 70 18C84 18 96 27 99 40C109 42 118 50 118 62C118 76 108 86 95 86H16Z"
                  fill={item.fill}
                />
              </svg>

              <div className="relative z-10 mb-1 flex items-center justify-center">{item.icon}</div>
              <span className="relative z-10 text-[10px] font-bold leading-[1.15] text-cocoa">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          DESKTOP VIEW (md+): Preserved unchanged
          ===================================================================== */}
      <section className="relative hidden bg-sand pb-32 pt-16 md:block">
        <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
          <CloudDivider fillColor="#F0E4D4" position="bottom" variant="scallop" />
        </div>

        <div className="mx-auto max-w-7xl px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              {homeConfig.promise.badge}
            </span>
            <h2 className="mt-1 font-heading text-4xl font-extrabold text-cocoa lg:text-5xl">
              {homeConfig.promise.heading}
            </h2>
            <p className="mt-2 text-base text-cocoa/80">{homeConfig.promise.subtext}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {homeConfig.promise.points.map((point, index) => (
              <div
                key={point.id}
                className={`flex flex-col justify-between p-7 transition-transform duration-200 hover:-translate-y-1 ${getShapeClasses(
                  point.shape
                )} ${getBgClasses(point.bgColor)}`}
              >
                <div>
                  <div className="mb-4 inline-block">{getTrustIcon(index)}</div>
                  <h3 className="font-heading text-xl font-bold leading-snug text-cocoa">
                    {point.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-cocoa/80">{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
