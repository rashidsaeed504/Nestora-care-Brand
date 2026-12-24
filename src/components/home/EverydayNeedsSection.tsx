import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { CategoryTile, CategoryTileSkeleton } from '@/components/ui/CategoryTile';
import { useCategoryTileImages } from '@/hooks/useData';
import type { CategoryRow } from '@/types/database';

interface EverydayNeedsSectionProps {
  categories: CategoryRow[];
  loading?: boolean;
  error?: string | null;
}

/**
 * PC Homepage Section: Shop by Everyday Needs (hidden on mobile < md).
 * Directly linked to Admin Portal → "PC Everyday Needs" (active subcategories: parent_id !== null).
 * Matches the desktop editorial mockup: seamless cream wave from Hero, left-aligned
 * title + subtitle, right-aligned "Explore All →", and a clean 6-column row of domed cloud tiles.
 */
export const EverydayNeedsSection: React.FC<EverydayNeedsSectionProps> = ({
  categories,
  loading = false,
  error = null,
}) => {
  // Active parent IDs (defense in depth alongside RLS parent_category_active)
  const activeParentIds = useMemo(
    () => new Set(categories.filter((c) => !c.parent_id && c.is_active).map((c) => c.id)),
    [categories]
  );

  // Everyday Needs managed via Admin Portal → PC Everyday Needs (parent_id !== null)
  const everydayNeeds = useMemo(
    () =>
      categories
        .filter(
          (c) =>
            c.is_active &&
            c.parent_id !== null &&
            (activeParentIds.size === 0 || activeParentIds.has(c.parent_id))
        )
        .sort(
          (a, b) =>
            a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
        ),
    [categories, activeParentIds]
  );

  // Batch fetch fallback images from newest active in-stock products in ONE query
  const { resolveImage } = useCategoryTileImages(everydayNeeds, categories);

  if (loading) {
    return (
      <section className="relative hidden bg-cream pb-20 pt-8 md:block lg:pb-24 lg:pt-10">
        <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
          <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
        </div>
        <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
          <div className="mb-8 flex items-end justify-between">
            <div className="space-y-2">
              <div className="h-8 w-64 animate-pulse rounded-pill bg-sand" />
              <div className="h-4 w-52 animate-pulse rounded-pill bg-sand/70" />
            </div>
            <div className="h-5 w-24 animate-pulse rounded-pill bg-sand" />
          </div>
          <ul className="everyday-needs-grid--pc" aria-label="Loading everyday needs">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <li key={i}>
                <CategoryTileSkeleton />
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (error || everydayNeeds.length === 0) {
    return (
      <div className="relative hidden bg-cream md:block">
        <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
          <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
        </div>
      </div>
    );
  }

  return (
    <section id="everyday-needs" className="relative hidden bg-cream pb-20 pt-6 md:block lg:pb-24 lg:pt-8">
      {/* Seamless Cloud Divider transitioning from warm peach Hero into Cream */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
        {/* Header Row: Left Title + Subtitle, Right "Explore All →" */}
        <div className="mb-7 flex items-end justify-between gap-4 lg:mb-9">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-cocoa md:text-[1.95rem] lg:text-[2.15rem]">
              Shop by Everyday Needs
            </h2>
            <p className="mt-1 font-body text-sm font-medium text-cocoa/75 md:text-[0.95rem]">
              Everything you need, in one place.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-pill px-2 font-body text-sm font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <span>Explore All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 6-Column Domed Arch Cloud Tiles linked directly to Admin PC Everyday Needs */}
        <ul className="everyday-needs-grid--pc" aria-label="Shop by everyday needs">
          {everydayNeeds.map((item) => (
            <li key={item.id}>
              <CategoryTile
                name={item.name}
                to={`/category/${item.slug}`}
                imageUrl={resolveImage(item)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
