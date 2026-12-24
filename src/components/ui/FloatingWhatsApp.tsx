import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { brand } from '@/config/brand';
import { useSettings } from '@/hooks/useData';
import { buildWhatsAppLink } from '@/lib/format';

export const FloatingWhatsApp: React.FC = () => {
  const location = useLocation();
  const { settings } = useSettings();
  const [showTooltip, setShowTooltip] = useState(false);

  // Do not render on admin pages or checkout
  if (location.pathname.startsWith('/admin') || location.pathname === '/checkout') {
    return null;
  }

  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to ask about products and same-day delivery in Lahore.'
  );

  return (
    <aside
      aria-label="WhatsApp live customer support"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-40 flex items-center gap-2 md:bottom-[calc(1.75rem+env(safe-area-inset-bottom,0px))] md:right-[calc(1.75rem+env(safe-area-inset-right,0px))]"
    >
      {/* Friendly Tooltip Pill (shows on hover so it never obstructs page content) */}
      {showTooltip && (
        <div
          role="status"
          className="relative hidden items-center gap-2 rounded-pill bg-cream px-3.5 py-2 text-xs font-bold text-cocoa shadow-floating lg:flex"
        >
          <span>Need help? Chat with us</span>
          <button
            type="button"
            onClick={() => setShowTooltip(false)}
            aria-label="Dismiss chat tooltip"
            className="rounded-full p-0.5 text-cocoa/60 hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* WhatsApp Floating Action Button */}
      <a
        href={whatsAppLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Nestora on WhatsApp"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-forest text-cream shadow-floating transition-transform duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest active:scale-95"
      >
        {/* Soft pulse animation ring */}
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full bg-forest/30 opacity-75"
          aria-hidden="true"
        />
        <MessageCircle className="relative h-7 w-7 transition-transform group-hover:rotate-6" />
      </a>
    </aside>
  );
};
