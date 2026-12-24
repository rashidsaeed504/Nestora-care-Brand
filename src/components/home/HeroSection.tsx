import React from 'react';
import {
  ArrowRight,
  Truck,
  Wallet,
  Headphones,
} from 'lucide-react';
import { homeConfig } from '@/config/home';
import { Button } from '@/components/ui/Button';
import { CloudShape, MoonShape } from '@/components/ui/DecorativeShapes';

interface HeroSectionProps {
  whatsAppLink: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ whatsAppLink }) => {
  return (
    <>
      {/* =====================================================================
          MOBILE HERO (< md): Matches uploaded editorial mobile mockup
          ===================================================================== */}
      <section className="relative bg-cream pb-3 pt-1 md:hidden">
        {/* Main Editorial Warm Peach Hero Canvas */}
        <div className="relative overflow-hidden rounded-b-[2rem] bg-[#F2DFCA]">
          {/* Editorial Mother & Baby Photo positioned cleanly on right (seamless studio peach backdrop) */}
          <img
            src="/images/hero-mom-baby.jpg"
            alt="Loving mother holding her sleeping baby"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_18%]"
          />

          {/* Soft Decorative Crescent Moon, White Cloud, and Botanical Leaves */}
          <div className="pointer-events-none absolute left-[45%] top-4 opacity-90" aria-hidden="true">
            <MoonShape size={28} fill="#F3B890" />
          </div>
          <div className="pointer-events-none absolute left-[41%] top-20 opacity-90" aria-hidden="true">
            <CloudShape size={46} fill="#FBF4EA" />
          </div>
          <svg
            viewBox="0 0 60 60"
            className="pointer-events-none absolute bottom-5 left-[40%] h-14 w-14 text-forest/55"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M26 56C25 42 29 30 37 18C30 22 24 30 23 39C18 33 13 30 6 29C11 37 17 43 24 46C24 50 24 53 26 56Z" />
            <ellipse cx="38" cy="24" rx="5" ry="9" transform="rotate(24 38 24)" opacity="0.85" />
          </svg>

          {/* Left Editorial Text Column */}
          <div className="relative z-10 max-w-[62%] px-4 pb-11 pt-6">
            <h1 className="font-heading text-[1.7rem] font-bold leading-[1.12] tracking-tight text-cocoa">
              {homeConfig.hero.headingRomanUrdu}
              <svg
                viewBox="0 0 20 20"
                className="ml-1 inline-block h-4 w-4 align-middle text-[#F2B591]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M10 17.5s-6.5-4.1-6.5-8.7A3.8 3.8 0 0 1 10 6.2a3.8 3.8 0 0 1 6.5 2.6c0 4.6-6.5 8.7-6.5 8.7z" />
              </svg>
            </h1>

            <p className="mt-2.5 font-body text-xs font-medium leading-snug text-cocoa/85">
              Gentle essentials for a happier, healthier tomorrow.
            </p>

            <div className="mt-4">
              <Button
                to="/shop"
                variant="primary"
                size="sm"
                trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                className="!px-4"
              >
                Shop Essentials
              </Button>
            </div>
          </div>
        </div>

        {/* Floating 3-Item Trust Strip tucked below Hero */}
        <div className="relative z-10 mx-3 -mt-5 rounded-3xl bg-peach-light px-2 py-2.5 shadow-floating/40">
          <div className="grid grid-cols-3 items-center divide-x-0 gap-1 text-cocoa">
            <div className="flex items-center justify-center gap-1.5 px-1">
              <Truck className="h-4 w-4 shrink-0 text-cocoa/80" />
              <span className="text-[10px] font-bold leading-tight text-cocoa">
                Same-Day Lahore Delivery
              </span>
            </div>

            <div className="flex items-center justify-center gap-1.5 px-1">
              <Wallet className="h-4 w-4 shrink-0 text-cocoa/80" />
              <span className="text-[10px] font-bold leading-tight text-cocoa">
                Cash on Delivery
              </span>
            </div>

            <a
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-2xl px-1 transition-colors hover:bg-cream/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Headphones className="h-4 w-4 shrink-0 text-cocoa/80" />
              <span className="text-[10px] font-bold leading-tight text-cocoa">
                WhatsApp Support
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          DESKTOP HERO (md+): Warm editorial split hero matching PC mockup
          (Navbar and mobile hero remain untouched)
          ===================================================================== */}
      <section className="relative hidden overflow-hidden bg-[#FFF2E5] md:block">
        {/* Soft Rolling Sage Hills peeking behind the bottom cream cloud wave */}
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-24 w-full lg:h-32"
          aria-hidden="true"
        >
          <path
            d="M0,120 C120,65 240,70 360,112 C490,155 620,62 760,96 C900,130 1050,82 1220,104 C1320,118 1390,90 1440,80 L1440,160 L0,160 Z"
            fill="#DCE5D4"
          />
        </svg>

        {/* Top-Right Peeking Sage Cloud */}
        <div
          className="pointer-events-none absolute -right-4 top-10 z-[1] opacity-90 lg:right-2 lg:top-12"
          aria-hidden="true"
        >
          <CloudShape size={96} fill="#9DAE94" />
        </div>

        {/* Center-Top Warm Peach Crescent Moon */}
        <div
          className="pointer-events-none absolute left-[48%] top-10 z-[2] -rotate-12 opacity-95 lg:left-[50%] lg:top-12"
          aria-hidden="true"
        >
          <MoonShape size={56} fill="#F5C4A0" />
        </div>

        {/* Floating Soft Cream Cloud gently overlapping left edge of the arch */}
        <div
          className="pointer-events-none absolute left-[46%] top-[54%] z-[3] opacity-95 lg:left-[47%] lg:top-[52%]"
          aria-hidden="true"
        >
          <CloudShape size={120} fill="#FFF9F2" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
          <div className="grid min-h-[460px] grid-cols-12 items-center gap-6 lg:min-h-[530px]">
            {/* Left Column: Editorial Headline, Subtext, Primary CTA, Trust Strip */}
            <div className="relative z-10 col-span-7 pb-24 pt-12 lg:col-span-6 lg:pb-28 lg:pt-14">
              <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-cocoa md:text-[2.45rem] lg:text-[2.85rem] xl:text-[3.65rem]">
                <span className="block">Naram care,</span>
                <span className="block sm:whitespace-nowrap">maa aur baby ke liye</span>
              </h1>

              <p className="mt-4 max-w-md font-body text-base font-medium leading-relaxed text-cocoa/85 md:text-lg lg:text-[1.18rem] lg:leading-snug">
                Gentle essentials for a happier,
                <br />
                healthier tomorrow.
              </p>

              <div className="mt-7">
                <Button
                  to="/shop"
                  variant="primary"
                  size="lg"
                  trailingIcon={<ArrowRight className="h-4 w-4" />}
                  className="px-8 text-base"
                >
                  Shop Essentials
                </Button>
              </div>

              {/* 3-Item Inline Trust Strip */}
              <div className="relative mt-9 flex flex-wrap items-center gap-5 lg:gap-7">
                {/* Tiny decorative peach heart tucked subtly behind trust strip */}
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute -top-5 left-[40%] h-5 w-5 text-[#F5C6A8]/70"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 21s-7.5-4.7-7.5-10A4.4 4.4 0 0 1 12 7.2 4.4 4.4 0 0 1 19.5 11C19.5 16.3 12 21 12 21z" />
                </svg>

                <div className="relative z-10 flex items-center gap-2.5 text-cocoa">
                  <Truck className="h-6 w-6 shrink-0 stroke-[1.6] text-cocoa/80" />
                  <div className="font-body text-xs font-semibold leading-tight text-cocoa/90 lg:text-[13px]">
                    <div>Same-Day</div>
                    <div>Delivery in Lahore</div>
                  </div>
                </div>

                <div className="relative z-10 flex items-center gap-2.5 text-cocoa">
                  <Wallet className="h-6 w-6 shrink-0 stroke-[1.6] text-cocoa/80" />
                  <div className="font-body text-xs font-semibold leading-tight text-cocoa/90 lg:text-[13px]">
                    <div>Cash on</div>
                    <div>Delivery</div>
                  </div>
                </div>

                <span
                  className="hidden h-8 w-[1.5px] rounded-full bg-cocoa/15 sm:inline-block"
                  aria-hidden="true"
                />

                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 flex min-h-[44px] items-center gap-2.5 rounded-2xl px-1.5 text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <Headphones className="h-6 w-6 shrink-0 stroke-[1.6] text-cocoa/80" />
                  <div className="font-body text-xs font-semibold leading-tight text-cocoa/90 lg:text-[13px]">
                    <div>WhatsApp</div>
                    <div>Support</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Column: Large Warm Peach Arch with Mother & Baby Portrait + Botanical Accents */}
            <div className="relative z-[2] col-span-5 flex h-full items-end justify-end self-stretch pt-4 lg:col-span-6 lg:pt-5">
              <div className="relative flex h-[430px] w-full max-w-[540px] items-end justify-center lg:h-[510px]">
                {/* Mother & Baby Portrait cleanly framed inside a seamless domed arch (zero outline rings) */}
                <div className="relative z-[2] h-[96%] w-[94%] overflow-hidden rounded-t-[260px] bg-[#F2DFCA]">
                  <img
                    src="/images/hero-mom-baby.jpg"
                    alt="Loving mother holding her sleeping baby"
                    decoding="async"
                    className="h-full w-full object-cover object-[84%_10%] scale-[1.08]"
                  />
                </div>

                {/* Left Botanical Sage Leaf Sprig */}
                <svg
                  viewBox="0 0 80 120"
                  className="pointer-events-none absolute bottom-10 -left-4 z-[4] h-24 w-16 text-[#697F62] lg:bottom-12 lg:-left-2 lg:h-28 lg:w-20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M42 115 C40 85 41 55 48 20"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <ellipse cx="32" cy="48" rx="9" ry="18" transform="rotate(-28 32 48)" opacity="0.92" />
                  <ellipse cx="55" cy="64" rx="8" ry="16" transform="rotate(24 55 64)" opacity="0.82" />
                  <ellipse cx="30" cy="82" rx="8" ry="15" transform="rotate(-32 30 82)" opacity="0.85" />
                </svg>

                {/* Right Botanical Sage Leaf Sprig */}
                <svg
                  viewBox="0 0 80 140"
                  className="pointer-events-none absolute bottom-10 -right-5 z-[4] h-28 w-16 text-[#A3B297] lg:bottom-12 lg:-right-4 lg:h-36 lg:w-20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M36 135 C38 98 42 62 46 18"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <ellipse cx="48" cy="36" rx="8" ry="18" transform="rotate(14 48 36)" opacity="0.92" />
                  <ellipse cx="28" cy="64" rx="9" ry="17" transform="rotate(-26 28 64)" opacity="0.88" />
                  <ellipse cx="52" cy="84" rx="9" ry="17" transform="rotate(28 52 84)" opacity="0.82" />
                  <ellipse cx="30" cy="106" rx="8" ry="15" transform="rotate(-22 30 106)" opacity="0.78" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
