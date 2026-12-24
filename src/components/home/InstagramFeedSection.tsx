import React from 'react';
import { Instagram, ArrowUpRight } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { brand } from '@/config/brand';
import { Button } from '@/components/ui/Button';
import { CloudDivider } from '@/components/ui/CloudDivider';

export const InstagramFeedSection: React.FC = () => {
  const brandWithSocial = brand as unknown as { instagramHandle?: string };
  const contactWithSocial = brand.contact as unknown as { instagramHandle?: string };
  const instagramHandle = brandWithSocial.instagramHandle || contactWithSocial.instagramHandle;
  const posts = homeConfig.instagram.posts;

  // Blueprint rule: Show the section only when brand.ts has an instagramHandle
  // and the list has at least 6 images. Until then it is hidden.
  if (!instagramHandle || posts.length < 6) {
    return null;
  }

  const heading = homeConfig.instagram.heading.replace('{handle}', instagramHandle);

  return (
    <section className="relative bg-cream pb-24 pt-12 md:pb-32 md:pt-16">
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#FBF4EA" position="bottom" variant="soft-wave" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
              <Instagram className="h-4 w-4" />
              <span>Instagram</span>
            </div>
            <h2 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-cocoa/80">{homeConfig.instagram.subtext}</p>
          </div>

          <Button
            href={`https://instagram.com/${instagramHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            variant="soft"
            size="md"
            trailingIcon={<ArrowUpRight className="h-4 w-4" />}
          >
            {homeConfig.instagram.ctaText}
          </Button>
        </div>

        {/* 6 Square Images with alternating arch masks */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {posts.slice(0, 6).map((post, index) => {
            const archClass =
              post.shapeVariant === 'arch-top' || index % 2 === 0
                ? 'rounded-t-[3rem] rounded-b-2xl'
                : 'rounded-t-2xl rounded-b-[3rem]';

            return (
              <a
                key={post.id}
                href={post.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative aspect-square overflow-hidden bg-sand/60 ${archClass} transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest`}
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  loading="lazy"
                  width={240}
                  height={240}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
