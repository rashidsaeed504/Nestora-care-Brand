import React from 'react';
import { ArrowLeft, Heart, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const About: React.FC = () => {
  return (
    <div className="bg-cream py-10 md:py-20">
      <SEOHead
        title="About Nestora | Mother & Baby Care Lahore"
        description="Learn about Nestora's gentle mission in Lahore: genuine mother and baby care essentials delivered same-day by our own local team."
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'About Us', item: '/about' },
        ]}
      />
      <div className="mx-auto max-w-4xl px-4 md:px-8">
        <div className="mb-6">
          <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.backToHome}</span>
          </Button>
        </div>

        <div className="mb-12 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Our Story &amp; Values
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl md:text-5xl">
            {copy.about.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-cocoa/80">
            {copy.about.subtitle}
          </p>
        </div>

        {/* Story Block */}
        <div className="mb-8 rounded-4xl bg-sand p-8 md:p-12">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-peach-light text-forest">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-cocoa sm:text-3xl">
            {copy.about.storyHeading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cocoa/85 sm:text-base">
            {copy.about.storyText}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cocoa/85 sm:text-base">
            We operate exclusively in {brand.contact.city}. Instead of relying on crowded
            third-party logistics where delicate boxes get crushed, our own local delivery team
            handles every order with patient tenderness.
          </p>
        </div>

        {/* Promises Grid */}
        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {copy.about.promisePoints.map((point, index) => {
            const icons = [
              <ShieldCheck key="1" className="h-6 w-6 text-forest" />,
              <Truck key="2" className="h-6 w-6 text-forest" />,
              <Sparkles key="3" className="h-6 w-6 text-forest" />,
            ];
            const colors = ['bg-peach-light', 'bg-sage-light', 'bg-sand'];
            return (
              <div
                key={point.title}
                className={`flex flex-col justify-between rounded-4xl p-6 ${colors[index % colors.length]}`}
              >
                <div>
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-cream/70">
                    {icons[index]}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-cocoa">{point.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-cocoa/80">{point.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Button to="/shop" variant="primary" size="lg">
            <span>{copy.common.shopNow}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
