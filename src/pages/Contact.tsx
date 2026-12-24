import React from 'react';
import { ArrowLeft, MessageCircle, MapPin, Clock, Phone, Mail } from 'lucide-react';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { buildWhatsAppLink, formatPhoneDisplay } from '@/lib/format';
import { useSettings } from '@/hooks/useData';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const Contact: React.FC = () => {
  const { settings } = useSettings();
  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const formattedPhone = formatPhoneDisplay(whatsAppNumber);
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to inquire about mother and baby care products.'
  );

  return (
    <div className="bg-cream py-10 md:py-20">
      <SEOHead
        title="Contact Care Team | Lahore"
        description="Get in touch with Nestora's mother & baby care team in Lahore. Direct WhatsApp assistance and phone support daily."
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Contact', item: '/contact' },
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
            Direct Local Support
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl md:text-5xl">
            {copy.contact.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-cocoa/80">
            {copy.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Left: Contact Info */}
          <div className="space-y-6">
            <div className="space-y-4 rounded-4xl bg-sand p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-peach-light text-forest">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-cocoa">
                    {copy.contact.hoursHeading}
                  </h3>
                  <p className="mt-0.5 text-xs text-cocoa/80">{copy.contact.hoursText}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage-light text-forest">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-cocoa">
                    {copy.contact.locationHeading}
                  </h3>
                  <p className="mt-0.5 text-xs text-cocoa/80">{copy.contact.locationText}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-forest">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-cocoa">
                    Phone &amp; WhatsApp
                  </h3>
                  <p className="mt-0.5 text-xs text-cocoa/80">{formattedPhone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-peach-light text-forest">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-cocoa">Email</h3>
                  <p className="mt-0.5 text-xs text-cocoa/80">{brand.contact.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Direct WhatsApp Chat Block */}
          <div className="flex flex-col justify-between rounded-4xl bg-peach-light p-6 text-center sm:p-8">
            <div>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-forest text-cream">
                <MessageCircle className="h-8 w-8" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-cocoa">
                Chat With Our Care Team
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-cocoa/80">
                {copy.contact.whatsAppPrompt} Our friendly team responds within minutes during
                delivery hours.
              </p>
            </div>

            <div className="mt-8">
              <Button
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="lg"
                fullWidth
                icon={<MessageCircle className="h-5 w-5" />}
              >
                <span>Start WhatsApp Chat</span>
              </Button>
              <p className="mt-2 text-xs text-cocoa/80">
                Available daily across all Lahore sectors
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
