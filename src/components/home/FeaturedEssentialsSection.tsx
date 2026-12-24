import React, { useRef, useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { useReviewStats } from '@/hooks/useReviewStats';
import type { ProductWithCategory } from '@/types/database';

interface FeaturedEssentialsSectionProps {
  products: ProductWithCategory[];
  loading: boolean;
  error: string | null;
  excludedProductIds: string[];
}

export const FeaturedEssentialsSection: React.FC<FeaturedEssentialsSectionProps> = ({
  products,
  loading,
  error,
  excludedProductIds,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Filter out products already shown in Sections 05 and 06
  const filteredProducts = useMemo(() => {
    const excludedSet = new Set(excludedProductIds);
    return products
      .filter((p) => !excludedSet.has(p.id) && p.is_active && p.stock > 0)
      .slice(0, 8);
  }, [products, excludedProductIds]);

  const productIds = useMemo(() => filteredProducts.map((p) => p.id), [filteredProducts]);
  const { statsMap } = useReviewStats(productIds);

  if (loading) {
    return (
      <section className="bg-sage-light/40 py-12 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-8 space-y-2">
            <div className="h-4 w-28 rounded-pill bg-sand animate-pulse" />
            <div className="h-8 w-60 rounded-pill bg-sand animate-pulse" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-4xl bg-sand/60 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Blueprint rule: If fewer than 3 products, hide the section completely
  if (error || filteredProducts.length < 3) {
    return null;
  }

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      const cardWidth = scrollContainerRef.current.clientWidth * 0.75;
      scrollContainerRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      const cardWidth = scrollContainerRef.current.clientWidth * 0.75;
      scrollContainerRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
    }
  };

  const showCarouselArrows = filteredProducts.length > 4;

  return (
    <section className="relative bg-sage-light pb-24 pt-12 md:pb-32 md:pt-16">
      {/* Seamless Cloud Divider */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#D5E0CF" position="bottom" variant="clouds" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Section Header with Carousel Controls */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              {homeConfig.featured.badge}
            </span>
            <h2 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
              {homeConfig.featured.heading}
            </h2>
            <p className="mt-2 text-sm text-cocoa/80">{homeConfig.featured.subtext}</p>
          </div>

          <div className="flex items-center gap-3">
            {showCarouselArrows && (
              <div className="hidden items-center gap-2 sm:flex">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={scrollLeft}
                  aria-label="Scroll featured products left"
                  className="min-h-11 min-w-11 !px-3"
                  leadingIcon={<ArrowLeft className="h-4 w-4" />}
                />
                <Button
                  variant="soft"
                  size="sm"
                  onClick={scrollRight}
                  aria-label="Scroll featured products right"
                  className="min-h-11 min-w-11 !px-3"
                  leadingIcon={<ArrowRight className="h-4 w-4" />}
                />
              </div>
            )}

            <Button
              to="/shop"
              variant="secondary"
              size="md"
              trailingIcon={<ArrowRight className="h-4 w-4" />}
            >
              {homeConfig.featured.viewAllCta}
            </Button>
          </div>
        </div>

        {/* Product Cards Row */}
        <div
          ref={scrollContainerRef}
          className={`flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none ${
            !showCarouselArrows ? 'sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4' : ''
          }`}
        >
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className={`shrink-0 snap-start ${
                showCarouselArrows
                  ? 'w-[80vw] sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]'
                  : 'w-[80vw] sm:w-auto'
              }`}
            >
              <ProductCard
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                compareAtPrice={
                  product.compare_at_price ? Number(product.compare_at_price) : null
                }
                imageUrl={product.images?.[0] || '/placeholder-baby-wash.svg'}
                categoryName={product.category?.name}
                stock={product.stock}
                ratingAvg={statsMap[product.id]?.rating_avg}
                ratingCount={statsMap[product.id]?.rating_count}
                className="h-full"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
