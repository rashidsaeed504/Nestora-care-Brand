import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import type { CategoryRow, ProductWithCategory } from '@/types/database';

interface RecommendedProductsSectionProps {
  currentProduct: ProductWithCategory;
  categories: CategoryRow[];
  limit?: number;
}

const STOP_WORDS = new Set([
  'with',
  'from',
  'your',
  'that',
  'this',
  'they',
  'them',
  'their',
  'have',
  'more',
  'daily',
  'pack',
  'size',
  'care',
  'essential',
  'essentials',
  'nestora',
  'lahore',
]);

function extractKeywords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return new Set(words);
}

/**
 * Recommends up to `limit` products tailored to the currently viewed product:
 *  1. Same exact category / subcategory (+100)
 *  2. Same parent department / sibling subcategory (+60)
 *  3. Shared product keywords in name/description (+18 per match, capped)
 *  4. Similar price tier within ±40% (+20)
 *  5. In-stock preference (+25) & featured boost (+8)
 */
export const RecommendedProductsSection: React.FC<RecommendedProductsSectionProps> = ({
  currentProduct,
  categories,
  limit = 4,
}) => {
  const { products: allProducts, loading } = useProducts();

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const categoryBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c])),
    [categories]
  );

  const recommendedProducts = useMemo(() => {
    const candidates = allProducts.filter(
      (p) => p.id !== currentProduct.id && p.slug !== currentProduct.slug && p.is_active
    );

    if (candidates.length === 0) return [];

    const currentCatSlug = currentProduct.category?.slug || null;
    const currentCatId =
      currentProduct.category_id ||
      (currentCatSlug ? categoryBySlug.get(currentCatSlug)?.id : undefined) ||
      currentProduct.category?.id ||
      null;
    const currentCatRecord =
      (currentCatId ? categoryById.get(currentCatId) : undefined) ||
      (currentCatSlug ? categoryBySlug.get(currentCatSlug) : undefined);
    const currentParentId =
      currentProduct.category?.parent_id || currentCatRecord?.parent_id || currentCatId;

    const currentPrice = Number(currentProduct.price) || 0;
    const currentKeywords = extractKeywords(
      `${currentProduct.name} ${currentProduct.description || ''}`
    );

    const scored = candidates.map((candidate) => {
      let score = 0;

      const candCatSlug = candidate.category?.slug || null;
      const candCatId =
        candidate.category_id ||
        (candCatSlug ? categoryBySlug.get(candCatSlug)?.id : undefined) ||
        candidate.category?.id ||
        null;
      const candCatRecord =
        (candCatId ? categoryById.get(candCatId) : undefined) ||
        (candCatSlug ? categoryBySlug.get(candCatSlug) : undefined);
      const candParentId =
        candidate.category?.parent_id || candCatRecord?.parent_id || candCatId;

      // 1. Exact same category / subcategory (prefer slug match when present, else category_id)
      const sameCategory =
        currentCatSlug && candCatSlug
          ? currentCatSlug === candCatSlug
          : Boolean(currentCatId && candCatId && currentCatId === candCatId);
      if (sameCategory) {
        score += 100;
      } else if (currentParentId && candParentId && currentParentId === candParentId) {
        // 2. Same parent department (e.g. both under Baby Care or both under Mother Care)
        score += 60;
      }

      // 3. Keyword overlap in title & description
      if (currentKeywords.size > 0) {
        const candKeywords = extractKeywords(
          `${candidate.name} ${candidate.description || ''}`
        );
        let sharedCount = 0;
        candKeywords.forEach((word) => {
          if (currentKeywords.has(word)) sharedCount += 1;
        });
        score += Math.min(sharedCount * 18, 54);
      }

      // 4. Similar price tier (±40%)
      const candPrice = Number(candidate.price) || 0;
      if (currentPrice > 0 && candPrice > 0) {
        const ratio = Math.abs(candPrice - currentPrice) / currentPrice;
        if (ratio <= 0.4) {
          score += 20;
        }
      }

      // 5. Availability & Featured priority
      if (candidate.stock > 0) {
        score += 25;
      }
      if (candidate.is_featured) {
        score += 8;
      }

      return { product: candidate, score };
    });

    scored.sort(
      (a, b) =>
        b.score - a.score ||
        b.product.created_at.localeCompare(a.product.created_at)
    );

    return scored.slice(0, limit).map((entry) => entry.product);
  }, [allProducts, currentProduct, categoryById, categoryBySlug, limit]);

  const recommendedIds = useMemo(
    () => recommendedProducts.map((p) => p.id),
    [recommendedProducts]
  );
  const { statsMap } = useReviewStats(recommendedIds);

  if (loading) {
    return (
      <section className="mt-14 md:mt-20" aria-label="Loading recommended products">
        <div className="mb-6 flex items-end justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-32 animate-pulse rounded-pill bg-sand" />
            <div className="h-7 w-56 animate-pulse rounded-pill bg-sand" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-4xl bg-sand/70 md:h-80" />
          ))}
        </div>
      </section>
    );
  }

  if (recommendedProducts.length === 0) {
    return null;
  }

  const exploreHref = currentProduct.category?.slug
    ? `/category/${currentProduct.category.slug}`
    : '/shop';

  return (
    <section
      id="recommended-products"
      className="mt-14 pt-4 md:mt-20"
      aria-labelledby="recommended-products-heading"
    >
      {/* Header Row */}
      <div className="mb-6 flex items-end justify-between gap-3 md:mb-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-forest md:text-xs">
            Recommended For You
          </span>
          <h2
            id="recommended-products-heading"
            className="mt-1 font-heading text-2xl font-bold tracking-tight text-cocoa sm:text-3xl"
          >
            You May Also Like
          </h2>
          <p className="mt-1 font-body text-xs text-cocoa/75 sm:text-sm">
            {currentProduct.category?.name
              ? `More gentle picks tailored to ${currentProduct.category.name}.`
              : 'Gentle essentials picked to go with this product.'}
          </p>
        </div>

        <Link
          to={exploreHref}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill px-2.5 text-xs font-bold text-cocoa transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest sm:text-sm"
        >
          <span>View All</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Responsive Product Grid: 2 cols on mobile (compact), 4 cols on md+ */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
        {recommendedProducts.map((item) => (
          <ProductCard
            key={item.id}
            id={item.id}
            name={item.name}
            slug={item.slug}
            price={Number(item.price)}
            compareAtPrice={item.compare_at_price ? Number(item.compare_at_price) : null}
            imageUrl={item.images?.[0] || '/placeholder-baby-wash.svg'}
            categoryName={item.category?.name}
            badge={item.is_featured ? 'Featured' : undefined}
            stock={item.stock}
            ratingAvg={statsMap[item.id]?.rating_avg}
            ratingCount={statsMap[item.id]?.rating_count}
            compactOnMobile
          />
        ))}
      </div>
    </section>
  );
};
