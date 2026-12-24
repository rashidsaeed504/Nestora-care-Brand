import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Star } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { useReviewStats } from '@/hooks/useReviewStats';
import { useCartStore } from '@/store/cart';
import { formatPKR } from '@/lib/format';
import { copy } from '@/config/copy';
import type { ProductWithCategory } from '@/types/database';

interface BestsellersSectionProps {
  products: ProductWithCategory[];
  isBestsellers: boolean;
  loading: boolean;
  error: string | null;
  onRenderedProductIds?: (ids: string[]) => void;
}

const AUTO_SWIPE_DELAY_MS = 500; // 0.5s pause between card swipes
const SWIPE_DURATION_MS = 450; // Smooth ease duration per card transition

export const BestsellersSection: React.FC<BestsellersSectionProps> = ({
  products,
  isBestsellers,
  loading,
  error,
  onRenderedProductIds,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((state) => state.addItem);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeMobileIndex, setActiveMobileIndex] = useState(0);

  // Refs for instant zero-lag touch pause & seamless resume from exact scroll position
  const isUserTouchingRef = useRef(false);
  const isProgrammaticScrollRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollSettleTimerRef = useRef<number | null>(null);

  const productIds = products.map((p) => p.id);
  const { statsMap } = useReviewStats(productIds);

  useEffect(() => {
    if (products.length > 0 && onRenderedProductIds) {
      onRenderedProductIds(products.map((p) => p.id));
    }
  }, [products, onRenderedProductIds]);

  const stopAutoSwipe = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isProgrammaticScrollRef.current = false;
  }, []);

  const syncActiveIndexFromScroll = useCallback(() => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;

    const currentLeft = el.scrollLeft;
    const baseOffset = el.offsetLeft;
    let closestIdx = 0;
    let minDiff = Infinity;
    cards.forEach((card, idx) => {
      const cardScrollLeft = card.offsetLeft - baseOffset;
      const diff = Math.abs(cardScrollLeft - currentLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveMobileIndex(closestIdx);
  }, []);

  const scheduleNextSwipe = useCallback(
    (delayMs = AUTO_SWIPE_DELAY_MS) => {
      stopAutoSwipe();
      if (isUserTouchingRef.current) return;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }

      timerRef.current = window.setTimeout(() => {
        const el = mobileTrackRef.current;
        if (!el || isUserTouchingRef.current) return;
        // Skip if hidden (e.g. desktop viewport md+) or not scrollable
        if (el.offsetParent === null || el.scrollWidth <= el.clientWidth + 4) {
          scheduleNextSwipe(AUTO_SWIPE_DELAY_MS);
          return;
        }

        const cards = Array.from(el.children) as HTMLElement[];
        if (cards.length <= 1) return;

        const maxScroll = el.scrollWidth - el.clientWidth;
        const startLeft = el.scrollLeft;
        const baseOffset = el.offsetLeft;

        // Find the next card strictly ahead of current scrollLeft; loop to 0 at end
        let targetLeft = 0;
        let nextIdx = 0;
        const nextCardIdx = cards.findIndex(
          (card) => card.offsetLeft - baseOffset > startLeft + 12
        );

        if (nextCardIdx !== -1 && startLeft < maxScroll - 8) {
          targetLeft = Math.min(cards[nextCardIdx].offsetLeft - baseOffset, maxScroll);
          nextIdx = nextCardIdx;
        } else {
          targetLeft = 0;
          nextIdx = 0;
        }

        const distance = targetLeft - startLeft;
        const startTime = performance.now();
        isProgrammaticScrollRef.current = true;

        const animate = (now: number) => {
          if (isUserTouchingRef.current) {
            isProgrammaticScrollRef.current = false;
            rafRef.current = null;
            return;
          }
          const progress = Math.min((now - startTime) / SWIPE_DURATION_MS, 1);
          // Smooth cubic ease-in-out
          const eased =
            progress < 0.5
              ? 4 * progress * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;

          el.scrollLeft = startLeft + distance * eased;

          if (progress < 1) {
            rafRef.current = window.requestAnimationFrame(animate);
          } else {
            rafRef.current = null;
            isProgrammaticScrollRef.current = false;
            setActiveMobileIndex(nextIdx);
            scheduleNextSwipe(AUTO_SWIPE_DELAY_MS);
          }
        };

        rafRef.current = window.requestAnimationFrame(animate);
      }, delayMs);
    },
    [stopAutoSwipe]
  );

  // Start auto-swipe on mount / products change; clean up on unmount
  useEffect(() => {
    if (loading || error || products.length < 3) return;
    scheduleNextSwipe(AUTO_SWIPE_DELAY_MS);
    return () => {
      stopAutoSwipe();
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, [loading, error, products.length, scheduleNextSwipe, stopAutoSwipe]);

  const handleInteractionStart = useCallback(() => {
    isUserTouchingRef.current = true;
    stopAutoSwipe();
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
      scrollSettleTimerRef.current = null;
    }
  }, [stopAutoSwipe]);

  const handleInteractionEnd = useCallback(() => {
    if (!isUserTouchingRef.current) return;
    isUserTouchingRef.current = false;
    syncActiveIndexFromScroll();
    // Wait briefly in case native touch momentum is still gliding, then resume from exact spot
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
    }
    scrollSettleTimerRef.current = window.setTimeout(() => {
      if (!isUserTouchingRef.current) {
        syncActiveIndexFromScroll();
        scheduleNextSwipe(AUTO_SWIPE_DELAY_MS);
      }
    }, 150);
  }, [scheduleNextSwipe, syncActiveIndexFromScroll]);

  const handleMobileScroll = useCallback(() => {
    syncActiveIndexFromScroll();
    // While user manually swipes or momentum scrolls, keep deferring resume until settled
    if (!isProgrammaticScrollRef.current && !isUserTouchingRef.current) {
      stopAutoSwipe();
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
      scrollSettleTimerRef.current = window.setTimeout(() => {
        if (!isUserTouchingRef.current) {
          scheduleNextSwipe(AUTO_SWIPE_DELAY_MS);
        }
      }, 180);
    }
  }, [scheduleNextSwipe, stopAutoSwipe, syncActiveIndexFromScroll]);

  const jumpToMobileCard = useCallback(
    (index: number) => {
      const el = mobileTrackRef.current;
      if (!el) return;
      const card = el.children[index] as HTMLElement | undefined;
      if (!card) return;
      stopAutoSwipe();
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      setActiveMobileIndex(index);
      if (!isUserTouchingRef.current) {
        scheduleNextSwipe(AUTO_SWIPE_DELAY_MS + 350);
      }
    },
    [scheduleNextSwipe, stopAutoSwipe]
  );

  const handleMobileAdd = (product: ProductWithCategory) => {
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        imageUrl: product.images?.[0] || '/placeholder-baby-wash.svg',
        maxStock: product.stock,
      },
      1
    );
    setAddedId(product.id);
    setTimeout(() => setAddedId((curr) => (curr === product.id ? null : curr)), 1500);
  };

  if (loading) {
    return (
      <section className="bg-cream py-6 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-4 flex items-center justify-between md:mb-8">
            <div className="space-y-2">
              <div className="h-6 w-52 animate-pulse rounded-pill bg-sand" />
              <div className="h-4 w-64 animate-pulse rounded-pill bg-sand/70" />
            </div>
          </div>
          {/* Mobile horizontal card skeleton */}
          <div className="space-y-3 md:hidden">
            <div className="h-32 animate-pulse rounded-3xl bg-sand/60" />
            <div className="h-32 animate-pulse rounded-3xl bg-sand/60" />
          </div>
          {/* Desktop 4-col skeleton */}
          <div className="hidden gap-6 md:grid md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-4xl bg-sand/60 p-4" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || products.length < 3) {
    return null;
  }

  const badge = isBestsellers
    ? homeConfig.bestsellers.bestsellerBadge
    : homeConfig.bestsellers.newArrivalsBadge;
  const heading = isBestsellers
    ? homeConfig.bestsellers.bestsellerHeading
    : homeConfig.bestsellers.newArrivalsHeading;
  const subtext = isBestsellers
    ? homeConfig.bestsellers.bestsellerSubtext
    : homeConfig.bestsellers.newArrivalsSubtext;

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

  const visibleProducts = products.slice(0, 8);
  const showCarouselArrows = visibleProducts.length > 4;

  return (
    <section className="relative bg-cream pb-8 pt-4 md:pb-32 md:pt-16">
      {/* Desktop Seamless Cloud Divider */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10 hidden md:block">
        <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
      </div>

      {/* =====================================================================
          MOBILE VIEW (< md): "Little Essentials, Loved Every Day" + Horizontal Cards
          ===================================================================== */}
      <div className="mx-auto max-w-md px-4 md:hidden">
        <div className="mb-3.5 flex items-end justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl font-bold leading-snug text-cocoa">
              Little Essentials, Loved Every Day
            </h2>
            <p className="mt-0.5 text-xs text-cocoa/75">
              Discover everyday favourites chosen by families.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-pill px-2 text-xs font-bold text-cocoa hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Horizontal Auto-Swipeable Cards (0.5s dwell, instant pause on touch, manual swipe supported) */}
        <div
          ref={mobileTrackRef}
          onTouchStart={handleInteractionStart}
          onTouchEnd={handleInteractionEnd}
          onTouchCancel={handleInteractionEnd}
          onPointerDown={handleInteractionStart}
          onPointerUp={handleInteractionEnd}
          onPointerCancel={handleInteractionEnd}
          onMouseEnter={handleInteractionStart}
          onMouseLeave={handleInteractionEnd}
          onScroll={handleMobileScroll}
          className="relative flex gap-3 overflow-x-auto pb-2 pt-0.5 scrollbar-none"
        >
          {visibleProducts.slice(0, 6).map((product) => {
            const stat = statsMap[product.id];
            const isAdded = addedId === product.id;
            const cardBadge = isBestsellers
              ? 'Best Seller'
              : product.is_featured
                ? 'Featured'
                : null;

            return (
              <article
                key={product.id}
                className="flex w-[88vw] max-w-[360px] shrink-0 items-center gap-3.5 rounded-3xl bg-[#FFFDF9] p-3.5 shadow-floating/40"
              >
                {/* Left Square Thumbnail */}
                <Link
                  to={`/product/${product.slug}`}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sand/45 p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <img
                    src={product.images?.[0] || '/placeholder-baby-wash.svg'}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </Link>

                {/* Right Info Column */}
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    {cardBadge && (
                      <span className="inline-block rounded-pill bg-peach px-2.5 py-0.5 text-[10px] font-bold text-cocoa">
                        {cardBadge}
                      </span>
                    )}

                    <h3 className="mt-1 line-clamp-2 font-heading text-sm font-bold leading-snug text-cocoa">
                      <Link
                        to={`/product/${product.slug}`}
                        className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    {stat && stat.rating_count > 0 && (
                      <div className="mt-1 flex items-center gap-1 text-[11px]">
                        <Star className="h-3 w-3 fill-[#E8A33D] text-[#E8A33D]" />
                        <span className="font-bold text-cocoa">
                          {Number(stat.rating_avg).toFixed(1)}
                        </span>
                        <span className="text-cocoa/60">({stat.rating_count})</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="font-heading text-base font-extrabold text-cocoa">
                      {formatPKR(Number(product.price))}
                    </span>

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleMobileAdd(product)}
                      disabled={product.stock <= 0}
                      className="!min-h-10 !px-3.5 !py-1.5 text-xs"
                      leadingIcon={isAdded ? <Check className="h-3.5 w-3.5" /> : undefined}
                    >
                      {product.stock <= 0
                        ? copy.common.outOfStock
                        : isAdded
                          ? 'Added'
                          : copy.common.addToCart}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Subtle Progress Dots */}
        {visibleProducts.slice(0, 6).length > 1 && (
          <div
            className="mt-2 flex items-center justify-center gap-1.5"
            aria-label="Product carousel position"
          >
            {visibleProducts.slice(0, 6).map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => jumpToMobileCard(idx)}
                aria-label={`View product ${idx + 1}`}
                className={`h-1.5 rounded-pill transition-all duration-300 ${
                  activeMobileIndex === idx ? 'w-5 bg-forest' : 'w-1.5 bg-cocoa/20'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* =====================================================================
          DESKTOP VIEW (md+): Preserved unchanged
          ===================================================================== */}
      <div className="mx-auto hidden max-w-7xl px-4 md:block md:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest">{badge}</span>
            <h2 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-cocoa/80">{subtext}</p>
          </div>

          <div className="flex items-center gap-3">
            {showCarouselArrows && (
              <div className="flex items-center gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={scrollLeft}
                  aria-label="Scroll products left"
                  className="min-h-11 min-w-11 !px-3"
                  leadingIcon={<ArrowLeft className="h-4 w-4" />}
                />
                <Button
                  variant="soft"
                  size="sm"
                  onClick={scrollRight}
                  aria-label="Scroll products right"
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
              {homeConfig.bestsellers.viewAllCta}
            </Button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className={`flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none ${
            !showCarouselArrows ? 'sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4' : ''
          }`}
        >
          {visibleProducts.map((product) => (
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
                badge={isBestsellers ? 'Bestseller' : product.is_featured ? 'Featured' : undefined}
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
