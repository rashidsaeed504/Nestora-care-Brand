import React from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { Button } from '@/components/ui/Button';

interface FaqSectionProps {
  whatsAppLink: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ whatsAppLink }) => {
  // Generate FAQPage JSON-LD
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeConfig.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section className="relative bg-sand pb-24 pt-12 md:pb-32 md:pt-16">
      {/* JSON-LD Schema for FAQs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Seamless Scallop Divider */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#F0E4D4" position="bottom" variant="scallop" />
      </div>

      <div className="mx-auto max-w-5xl px-4 md:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            {homeConfig.faq.badge}
          </span>
          <h2 className="mt-1 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl md:text-5xl">
            {homeConfig.faq.heading}
          </h2>
          <p className="mt-2 text-sm text-cocoa/80 sm:text-base">
            {homeConfig.faq.subtext}
          </p>
        </div>

        {/* Accessible Accordion: 2 columns desktop, 1 column phone */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {homeConfig.faq.items.map((item) => (
            <details
              key={item.id}
              className="group rounded-3xl bg-cream p-5 text-cocoa transition-colors hover:bg-peach-light/60 focus-within:ring-2 focus-within:ring-forest"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-left font-heading text-base font-bold select-none focus:outline-none">
                <span>{item.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-forest transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-3 font-body text-sm leading-relaxed text-cocoa/85">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        {/* WhatsApp Link at Bottom */}
        <div className="mt-10 text-center">
          <Button
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            variant="soft"
            size="md"
            className="!bg-cream !text-cocoa hover:!bg-sand"
            leadingIcon={<MessageCircle className="h-4 w-4 text-forest" />}
          >
            {homeConfig.faq.whatsappPrompt}
          </Button>
        </div>
      </div>
    </section>
  );
};
