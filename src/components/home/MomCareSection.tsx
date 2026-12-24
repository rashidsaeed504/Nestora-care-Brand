import React, { useEffect, useMemo } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { useReviewStats } from '@/hooks/useReviewStats';
import type { ProductWithCategory } from '@/types/database';

interface MomCareSectionProps {
  products: ProductWithCategory[];
  loading: boolean;
  error: string | null;
  excludedProductIds: string[];
  onRenderedProductIds?: (ids: string[]) => void;
}

export const MomCareSection: React.FC<MomCareSectionProps> = ({
  products,
  loading,
  error,
  excludedProductIds,
  onRenderedProductIds,
}) => {
  const filteredProducts = useMemo(() => {
    const excludedSet = new Set(excludedProductIds);
    return products
      .filter((p) => !excludedSet.has(p.id) && p.is_active && p.stock > 0)
      .slice(0, 4);
  }, [products, excludedProductIds]);

  const productIds = useMemo(() => filteredProducts.map((p) => p.id), [filteredProducts]);
  const { statsMap } = useReviewStats(productIds);

  useEffect(() => {
    if (filteredProducts.length > 0 && onRenderedProductIds) {
      onRenderedProductIds(filteredProducts.map((p) => p.id));
    }
  }, [filteredProducts, onRenderedProductIds]);

  const showDesktopSection = !loading && !error && filteredProducts.length >= 3;

  return (
    <>
      {/* =====================================================================
          MOBILE VIEW (< md): Soft Sage-Light "Because Mom Deserves Gentle Care Too." Banner
          ===================================================================== */}
      <section className="bg-cream px-4 py-4 md:hidden">
        <div className="relative mx-auto max-w-md overflow-hidden rounded-4xl bg-[#C8D4C0]">
          {/* Editorial Skincare Bottles + Knitted Bunny Photo seamlessly blended on right */}
          <img
            src="/images/mom-care-banner.jpg"
            alt="Gentle maternal skincare bottles and knitted bunny on folded linen"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-[52%] object-cover object-center"
          />

          {/* Tiny soft peach heart accent */}
          <svg
            viewBox="0 0 20 20"
            className="pointer-events-none absolute left-[48%] top-5 z-10 h-4 w-4 text-[#F2B591]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M10 17.5s-6.5-4.1-6.5-8.7A3.8 3.8 0 0 1 10 6.2a3.8 3.8 0 0 1 6.5 2.6c0 4.6-6.5 8.7-6.5 8.7z" />
          </svg>

          {/* Left Copy & CTA */}
          <div className="relative z-10 max-w-[60%] px-5 py-6">
            <h2 className="font-heading text-xl font-bold leading-[1.15] text-cocoa">
              Because Mom Deserves Gentle Care Too.
            </h2>
            <p className="mt-2 font-body text-xs leading-snug text-cocoa/80">
              From maternity essentials to everyday self-care.
            </p>
            <div className="mt-4">
              <Button
                to="/category/mother-care"
                variant="primary"
                size="sm"
                trailingIcon={<ArrowRight className="h-3.5 w-3.5" />}
                className="!px-4 text-xs"
              >
                Explore Mother Care
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          DESKTOP VIEW (md+): Preserved unchanged
          ===================================================================== */}
      {loading && (
        <section className="hidden bg-peach-light/40 py-20 md:block">
          <div className="mx-auto max-w-7xl px-8">
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-5 h-80 animate-pulse rounded-b-3xl rounded-t-[4rem] bg-sand/60" />
              <div className="col-span-7 grid grid-cols-2 gap-6">
                <div className="h-80 animate-pulse rounded-4xl bg-sand/60" />
                <div className="h-80 animate-pulse rounded-4xl bg-sand/60" />
              </div>
            </div>
          </div>
        </section>
      )}

      {showDesktopSection && (
        <section className="relative hidden bg-peach-light pb-32 pt-16 md:block">
          <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
            <CloudDivider fillColor="#FBE3D2" position="bottom" variant="soft-wave" />
          </div>

          <div className="mx-auto max-w-7xl px-8">
            <div className="grid grid-cols-12 items-center gap-12">
              <div className="col-span-5 flex flex-col items-start">
                <div className="mb-4 inline-flex items-center gap-2 rounded-pill bg-cream px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest">
                  <Heart className="h-3.5 w-3.5 fill-forest" />
                  <span>{homeConfig.momFeature.badge}</span>
                </div>

                <h2 className="font-heading text-4xl font-extrabold text-cocoa lg:text-5xl">
                  {homeConfig.momFeature.heading}
                </h2>

                <p className="mt-4 font-body text-lg leading-relaxed text-cocoa/85">
                  {homeConfig.momFeature.subtext}
                </p>

                <div className="mt-6 flex w-full max-w-md justify-center overflow-hidden rounded-b-3xl rounded-t-[5rem] bg-peach p-6">
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center">
                    <svg
                      viewBox="0 0 200 150"
                      className="h-full w-full"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle cx="100" cy="75" r="55" fill="#F0E4D4" />
                      <path
                        d="M60 110C60 85 80 65 105 65C130 65 150 85 150 110C150 120 140 128 105 128C70 128 60 120 60 110Z"
                        fill="#D5E0CF"
                      />
                      <circle cx="105" cy="50" r="18" fill="#4E6B4F" />
                      <path
                        d="M130 95C130 80 140 70 155 70C170 70 180 80 180 95C180 102 173 108 155 108C137 108 130 102 130 95Z"
                        fill="#FBE3D2"
                      />
                      <circle cx="155" cy="60" r="11" fill="#3B2F2A" />
                      <path
                        d="M20 135C50 125 150 125 180 135"
                        stroke="#4E6B4F"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    to="/category/mother-care"
                    variant="primary"
                    size="lg"
                    trailingIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {homeConfig.momFeature.ctaText}
                  </Button>
                </div>
              </div>

              <div className="col-span-7 grid grid-cols-2 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    slug={product.slug}
                    price={Number(product.price)}
                    compareAtPrice={
                      product.compare_at_price ? Number(product.compare_at_price) : null
                    }
                    imageUrl={product.images?.[0] || '/placeholder-nipple-butter.svg'}
                    categoryName={product.category?.name || 'Mother Care'}
                    stock={product.stock}
                    ratingAvg={statsMap[product.id]?.rating_avg}
                    ratingCount={statsMap[product.id]?.rating_count}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
