import React from 'react';
import { homeConfig } from '@/config/home';
import { MoonShape } from '@/components/ui/DecorativeShapes';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { Button } from '@/components/ui/Button';

export const BrandNoteSection: React.FC = () => {
  return (
    <section className="relative bg-peach-light pb-24 pt-14 md:pb-32 md:pt-20">
      {/* Seamless Clouds Divider from previous section */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#FBE3D2" position="bottom" variant="clouds" />
      </div>

      {/* Inner overflow-hidden decorative wrapper */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute right-8 top-10 opacity-75 md:right-24 md:top-14">
          <MoonShape size={60} fill="#FBF4EA" />
        </div>
      </div>

      <div className="relative mx-auto max-w-3xl px-4 text-center md:px-8">
        <span className="text-xs font-bold uppercase tracking-wider text-forest">
          Our Philosophy
        </span>
        <h2 className="mt-2 font-heading text-2xl font-bold text-cocoa sm:text-3xl md:text-4xl">
          {homeConfig.brandNote.title}
        </h2>

        {/* Calm Fraunces serif text */}
        <div className="mt-7 space-y-5">
          {homeConfig.brandNote.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className="font-heading text-lg font-normal leading-relaxed text-cocoa/90 sm:text-xl md:text-2xl"
            >
              &ldquo;{p}&rdquo;
            </p>
          ))}
        </div>

        {/* Sign-off */}
        <p className="mt-7 font-heading text-base font-bold italic text-forest sm:text-lg">
          — {homeConfig.brandNote.signoff}
        </p>

        {/* Link to About page */}
        <div className="mt-8">
          <Button
            to="/about"
            variant="soft"
            size="md"
            className="!bg-cream !text-cocoa hover:!bg-sand"
          >
            {homeConfig.brandNote.aboutCta}
          </Button>
        </div>
      </div>
    </section>
  );
};
