import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { Button } from '@/components/ui/Button';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { buildWhatsAppLink, formatPhoneDisplay } from '@/lib/format';

interface WhatsAppSupportSectionProps {
  whatsAppNumber: string | null;
}

export const WhatsAppSupportSection: React.FC<WhatsAppSupportSectionProps> = ({
  whatsAppNumber,
}) => {
  // Blueprint rule: If no number is set, hide the section
  if (!whatsAppNumber) {
    return null;
  }

  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I need help with mother and baby essentials.'
  );

  const formattedPhone = formatPhoneDisplay(whatsAppNumber);

  return (
    <section className="relative bg-sage-light pb-24 pt-12 md:pb-32 md:pt-16">
      {/* Seamless Soft Wave Divider */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#D5E0CF" position="bottom" variant="soft-wave" />
      </div>

      <div className="mx-auto max-w-5xl px-4 md:px-8">
        <div className="flex flex-col items-center justify-between gap-8 rounded-4xl bg-cream p-8 text-center sm:p-12 md:flex-row md:text-left">
          {/* Left Side: Caring prompt */}
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-pill bg-sage-light px-3.5 py-1 text-xs font-bold text-forest">
              <Phone className="h-3.5 w-3.5" />
              <span>{formattedPhone}</span>
            </div>

            <h2 className="font-heading text-2xl font-extrabold text-cocoa sm:text-3xl md:text-4xl">
              {homeConfig.whatsAppCta.heading}
            </h2>

            <p className="mt-3 font-body text-sm leading-relaxed text-cocoa/85 sm:text-base">
              {homeConfig.whatsAppCta.subtext}
            </p>
          </div>

          {/* Right Side: Direct Button in brand colors (Forest green, not WhatsApp green) */}
          <div className="shrink-0">
            <Button
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              leadingIcon={<MessageCircle className="h-4 w-4" />}
            >
              {homeConfig.whatsAppCta.buttonText}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
