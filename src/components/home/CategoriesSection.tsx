import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { homeConfig } from '@/config/home';
import type { CategoryRow } from '@/types/database';

interface CategoriesSectionProps {
  categories: CategoryRow[];
  loading: boolean;
  error: string | null;
}

const BabyFaceIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="h-11 w-11" fill="none" aria-hidden="true">
    <circle cx="32" cy="34" r="19" fill="#FBE3D2" />
    <path d="M24 17c3-5 11-6 15-1-2 2-6 3-9 2s-5 0-6-1z" fill="#6D4C3D" />
    <circle cx="25" cy="34" r="2.2" fill="#3B2F2A" />
    <circle cx="39" cy="34" r="2.2" fill="#3B2F2A" />
    <circle cx="20" cy="39" r="3" fill="#F6B89E" opacity="0.7" />
    <circle cx="44" cy="39" r="3" fill="#F6B89E" opacity="0.7" />
    <path d="M27.5 41.5c2 2.2 7 2.2 9 0" stroke="#3B2F2A" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MotherSilhouetteIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="h-11 w-11" fill="none" aria-hidden="true">
    <path
      d="M33 13c-10 0-17 7-17 17 0 6 2 11 4 15h26c2-4 4-9 4-15 0-10-7-17-17-17z"
      fill="#7A5B47"
    />
    <path
      d="M27 25c2 5 6 8 11 10 1 5-2 10-7 12-5-2-8-7-7-12 0-4 1-7 3-10z"
      fill="#FBE3D2"
    />
    <path d="M23 48c4-3 14-3 18 0" stroke="#4E6B4F" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/**
 * Mobile Homepage Category Section ("Shop by Category").
 * - Mobile (< md): Domed arch tiles linked directly to Admin → Mobile Categories (parent_id === null).
 * - Desktop (md+): Hidden (replaced on PC by Shop by Everyday Needs).
 */
export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  categories,
  loading,
  error,
}) => {
  const topCategories = useMemo(
    () =>
      categories
        .filter((c) => !c.parent_id && c.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  if (loading) {
    return (
      <section id="categories" className="relative bg-cream pb-10 pt-6 md:hidden">
        <div className="mx-auto max-w-md px-4">
          <div className="mb-6 text-center">
            <div className="mx-auto h-7 w-52 animate-pulse rounded-pill bg-sand" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-36 animate-pulse rounded-t-[3rem] rounded-b-2xl bg-sand" />
            <div className="h-36 animate-pulse rounded-t-[3rem] rounded-b-2xl bg-sand" />
          </div>
        </div>
      </section>
    );
  }

  if (error || topCategories.length === 0) {
    return null;
  }

  const mobileTileColors = ['bg-sage-light', 'bg-peach', 'bg-peach-light', 'bg-sand'];

  return (
    <section id="categories" className="relative bg-cream pb-8 pt-6 md:hidden">
      {/* =====================================================================
          MOBILE VIEW (< md): Domed Arch Category Tiles linked to Admin Mobile Categories
          ===================================================================== */}
      <div className="relative mx-auto max-w-md overflow-hidden px-4">
        {/* Heading with Decorative Rays */}
        <div className="mb-5 text-center">
          <div className="inline-flex items-center justify-center gap-2.5">
            <svg viewBox="0 0 22 24" className="h-5 w-5 text-[#E5A982]" fill="none" aria-hidden="true">
              <path d="M18 5L8 2M18 12H5M18 19L8 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <h2 className="font-heading text-2xl font-bold text-cocoa">
              {homeConfig.categoriesSection.heading}
            </h2>
            <svg viewBox="0 0 22 24" className="h-5 w-5 text-[#E5A982]" fill="none" aria-hidden="true">
              <path d="M4 5L14 2M4 12H17M4 19L14 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          <p className="mt-1 text-xs font-medium text-cocoa/75">
            Everything you need, in one place.
          </p>
        </div>

        {/* Subtle Botanical Leaves on Outer Edges */}
        <svg
          viewBox="0 0 36 72"
          className="pointer-events-none absolute -left-1 bottom-2 h-16 w-8 text-sage/85"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18 68C17 48 16 28 19 8" stroke="currentColor" strokeWidth="2" fill="none" />
          <ellipse cx="11" cy="24" rx="5" ry="9" transform="rotate(-30 11 24)" />
          <ellipse cx="25" cy="36" rx="5" ry="9" transform="rotate(30 25 36)" />
          <ellipse cx="12" cy="48" rx="5" ry="9" transform="rotate(-25 12 48)" />
        </svg>
        <svg
          viewBox="0 0 36 72"
          className="pointer-events-none absolute -right-1 bottom-2 h-16 w-8 text-sage/85"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18 68C19 48 20 28 17 8" stroke="currentColor" strokeWidth="2" fill="none" />
          <ellipse cx="25" cy="24" rx="5" ry="9" transform="rotate(30 25 24)" />
          <ellipse cx="11" cy="36" rx="5" ry="9" transform="rotate(-30 11 36)" />
          <ellipse cx="24" cy="48" rx="5" ry="9" transform="rotate(25 24 48)" />
        </svg>

        {/* 2-Column Domed Arch Cards */}
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {topCategories.map((category, idx) => {
            const tileBg = mobileTileColors[idx % mobileTileColors.length];
            const isMother =
              category.slug.includes('mother') ||
              category.slug.includes('maternity') ||
              category.name.toLowerCase().includes('mother');

            return (
              <div
                key={category.id}
                className={`group relative flex flex-col items-center justify-center rounded-t-[3.25rem] rounded-b-2xl px-3 pb-4 pt-5 text-center transition-transform active:scale-[0.98] ${tileBg}`}
              >
                <Link
                  to={`/category/${category.slug}`}
                  aria-label={`Explore ${category.name}`}
                  className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                />

                <div className="mb-2 flex h-12 w-12 items-center justify-center">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt=""
                      loading="lazy"
                      className="h-12 w-12 object-contain mix-blend-multiply"
                    />
                  ) : isMother ? (
                    <MotherSilhouetteIcon />
                  ) : (
                    <BabyFaceIcon />
                  )}
                </div>

                <h3 className="line-clamp-2 font-body text-sm font-extrabold leading-tight text-cocoa">
                  {category.name}
                </h3>

                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-cocoa/80">
                  <span>Explore</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
