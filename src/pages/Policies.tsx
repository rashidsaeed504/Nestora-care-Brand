import React, { useEffect } from 'react';
import { ArrowLeft, Truck, RefreshCw, HeartHandshake, ShieldCheck, Lock, FileText } from 'lucide-react';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

interface PoliciesProps {
  section?: 'delivery' | 'privacy' | 'terms';
}

export const Policies: React.FC<PoliciesProps> = ({ section }) => {
  useEffect(() => {
    if (!section) return;
    const el = document.getElementById(`policy-${section}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [section]);

  return (
    <div className="bg-cream py-10 md:py-20">
      <SEOHead
        title={
          section === 'privacy'
            ? 'Privacy Policy | Nestora'
            : section === 'terms'
              ? 'Terms of Service | Nestora'
              : 'Delivery, Returns & COD Policies | Lahore'
        }
        description="Nestora's clear customer policies in Lahore: same-day hand delivery, 7-day unopened returns, Cash on Delivery, privacy policy, and terms of service."
        breadcrumbs={[
          { name: 'Home', item: '/' },
          {
            name:
              section === 'privacy'
                ? 'Privacy Policy'
                : section === 'terms'
                  ? 'Terms of Service'
                  : 'Policies',
            item: section === 'privacy' ? '/privacy' : section === 'terms' ? '/terms' : '/policies',
          },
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
            Lahore Delivery, Privacy &amp; Terms
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl md:text-5xl">
            {copy.policies.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-cocoa/80">
            {copy.policies.subtitle}
          </p>
        </div>

        <div className="space-y-6">
          {/* Section 1: Delivery Policy */}
          <div id="policy-delivery" className="scroll-mt-24 rounded-4xl bg-sand p-8 md:p-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-peach-light text-forest">
              <Truck className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-cocoa">
              {copy.policies.deliveryHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa/85">
              {copy.policies.deliveryText}
            </p>
            <div className="mt-4 space-y-1 rounded-2xl bg-cream p-4 text-xs text-cocoa">
              <p className="font-bold text-forest">
                • Coverage: All Lahore sectors &amp; neighborhoods
              </p>
              <p>• Cut-off: Orders placed before 6:00 PM are delivered today</p>
              <p>• Next-day: Orders placed after 6:00 PM are delivered first thing tomorrow</p>
            </div>
          </div>

          {/* Section 2: Returns Policy */}
          <div className="rounded-4xl bg-peach-light p-8 md:p-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-forest">
              <RefreshCw className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-cocoa">
              {copy.policies.returnsHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa/85">
              {copy.policies.returnsText}
            </p>
            <div className="mt-4 space-y-1 rounded-2xl bg-cream p-4 text-xs text-cocoa">
              <p className="font-bold text-forest">• Window: 7 calendar days from delivery date</p>
              <p>• Condition: Unopened, untampered, original packaging</p>
              <p>• Damaged items: Immediate free doorstep replacement</p>
            </div>
          </div>

          {/* Section 3: Cash on Delivery Terms */}
          <div className="rounded-4xl bg-sage-light p-8 md:p-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-forest">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-cocoa">
              {copy.policies.paymentHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa/85">
              {copy.policies.paymentText}
            </p>
            <div className="mt-4 space-y-1 rounded-2xl bg-cream p-4 text-xs text-cocoa">
              <p className="font-bold text-forest">
                • Exact change preferred for delivery personnel
              </p>
              <p>• No card machines needed at the doorstep for COD orders</p>
            </div>
          </div>

          {/* Section 4: Privacy Policy */}
          <div id="policy-privacy" className="scroll-mt-24 rounded-4xl bg-sand p-8 md:p-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-forest">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-cocoa">Privacy Policy</h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa/85">
              We collect only the information needed to fulfill and deliver your orders in Lahore —
              your name, mobile number, delivery address, and optional account email. We never sell
              or share your personal details with third-party marketers.
            </p>
            <div className="mt-4 space-y-1 rounded-2xl bg-cream p-4 text-xs text-cocoa">
              <p className="font-bold text-forest">
                • Order details are used strictly for doorstep delivery and WhatsApp updates
              </p>
              <p>• You can view or edit your saved profile anytime inside My Account</p>
            </div>
          </div>

          {/* Section 5: Terms of Service */}
          <div id="policy-terms" className="scroll-mt-24 rounded-4xl bg-peach-light p-8 md:p-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-forest">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-cocoa">Terms of Service</h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa/85">
              Nestora offers gentle everyday mother and baby care essentials within Lahore. We do
              not sell prescription medicines or medical treatments; please consult a qualified
              doctor or pediatrician for any medical concerns. All prices are shown in PKR and
              confirmed at checkout.
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-cocoa/70">
          <ShieldCheck className="h-4 w-4 text-forest" />
          <span>Nestora Quality Guarantee • Built for Lahore Families</span>
        </div>
      </div>
    </div>
  );
};
