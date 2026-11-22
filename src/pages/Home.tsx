import React, { useMemo } from 'react';
import {
  ArrowRight,
  Sparkles,
  MessageCircle,
  Clock,
  CheckCircle2,
  Package,
  Milk,
  Heart,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { copy } from '@/config/copy';
import { useCategories, useProducts, useSettings } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { ArchTile } from '@/components/ui/ArchTile';
import { ProductCard } from '@/components/ui/ProductCard';
import { CloudDivider } from '@/components/ui/CloudDivider';
import { CloudShape, MoonShape } from '@/components/ui/DecorativeShapes';
import { buildWhatsAppLink } from '@/lib/format';
import { SEOHead } from '@/components/seo/SEOHead';

export const Home: React.FC = () => {
  const { categories, loading: categoriesLoading } = useCategories();
  const { products: featuredProducts, loading: productsLoading } = useProducts({
    featuredOnly: true,
    limit: 6,
  });
  const { settings } = useSettings();

  const productIds = useMemo(() => featuredProducts.map((p) => p.id), [featuredProducts]);
  const { statsMap } = useReviewStats(productIds);

  const topCategories = useMemo(() => {
    return categories.filter((c) => !c.parent_id);
  }, [categories]);

  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to order mother & baby care essentials.'
  );

  // Format same-day cutoff for friendly display
  const rawCutoff = settings?.same_day_cutoff || '18:00';
  const cutoffTime = rawCutoff.startsWith('18') ? '6:00 PM' : rawCutoff.slice(0, 5);

  const getCategoryIcon = (index: number) => {
    switch (index % 4) {
      case 0:
        return <Package className="h-6 w-6 text-forest" />;
      case 1:
        return <Sparkles className="h-6 w-6 text-cocoa" />;
      case 2:
        return <Milk className="h-6 w-6 text-forest" />;
      case 3:
        return <Heart className="h-6 w-6 text-cocoa" />;
      default:
        return <Sparkles className="h-6 w-6 text-forest" />;
    }
  };

  const tileColors: Array<'sage-light' | 'peach-light' | 'sand' | 'peach'> = [
    'sage-light',
    'peach-light',
    'sand',
    'peach',
  ];

  return (
    <div className="bg-cream">
      <SEOHead
        title="Mother & Baby Care Lahore | Same-Day Delivery"
        description="Mother and baby care essentials delivered same-day in Lahore. Gentle baby wash, wipes, maternity butter, and formula with Cash on Delivery."
      />
      {/* =========================================================================
          1. HERO SECTION: Peach block with cloud and moon shapes, one clear promise
          ========================================================================= */}
      <section className="relative overflow-hidden bg-peach pb-20 pt-12 md:pb-32 md:pt-20">
        {/* Decorative Floating Cloud & Moon Elements */}
        <div className="pointer-events-none absolute left-6 top-8 hidden opacity-80 sm:block">
          <CloudShape size={90} fill="#FBF4EA" />
        </div>
        <div className="pointer-events-none absolute right-10 top-12 opacity-85">
          <MoonShape size={52} fill="#FBF4EA" />
        </div>
        <div className="pointer-events-none absolute bottom-20 right-24 hidden opacity-75 md:block">
          <CloudShape size={110} fill="#FBE3D2" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 text-center md:px-8">
          {/* Badge: Same-Day in Lahore */}
          <div className="mb-6 inline-flex">
            <Pill variant="forest" size="md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cream" />
              <span>{copy.common.sameDayBadge}</span>
            </Pill>
          </div>

          {/* One Clear Promise Heading */}
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-cocoa sm:text-5xl md:text-6xl lg:text-7xl">
            {copy.home.heroPromise}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl font-body text-base leading-relaxed text-cocoa/85 sm:text-lg md:text-xl">
            {copy.home.heroSubtext}
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <Button to="/shop" variant="primary" size="lg">
              <span>{copy.home.heroCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button href="#categories" variant="sand" size="lg">
              <span>Browse Categories</span>
            </Button>
          </div>

          {/* Fast Features Pill Strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-cocoa">
            <span className="rounded-pill bg-cream/90 px-4 py-2">✓ 100% Genuine Essentials</span>
            <span className="rounded-pill bg-cream/90 px-4 py-2">
              ✓ Direct Lahore Hand-Delivery
            </span>
            <span className="rounded-pill bg-cream/90 px-4 py-2">✓ Cash on Delivery (COD)</span>
          </div>
        </div>

        {/* Cloud Divider transitioning seamlessly from Peach Hero into Cream Content */}
        <div className="absolute -bottom-1 left-0 right-0">
          <CloudDivider fillColor="#FBF4EA" position="bottom" variant="clouds" />
        </div>
      </section>

      {/* =========================================================================
          2. CATEGORY TILES: Alternating arch shapes (round top, round bottom)
          ========================================================================= */}
      <section id="categories" className="py-12 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          {/* Section Heading */}
          <div className="mb-10 text-center md:mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              Explore Our Range
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
              {copy.home.categoriesHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-cocoa/80 sm:text-base">
              {copy.home.categoriesSubheading}
            </p>
          </div>

          {/* Alternating Arch Tiles Grid with live Supabase data */}
          {categoriesLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`h-64 rounded-4xl p-6 ${tileColors[i % 4]} animate-pulse opacity-60`}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {topCategories.map((category, index) => (
                <ArchTile
                  key={category.id}
                  title={category.name}
                  description={category.description || undefined}
                  shapeVariant={index % 2 === 0 ? 'arch-top' : 'arch-bottom'}
                  bgColor={tileColors[index % tileColors.length]}
                  icon={getCategoryIcon(index)}
                  to={`/category/${category.slug}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          3. FEATURED PRODUCTS: Peach-light blocks, arch image mask in sage-light
          ========================================================================= */}
      <section className="py-12 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left md:mb-14">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                Mothers' Trusted Choices
              </span>
              <h2 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl">
                {copy.home.featuredHeading}
              </h2>
              <p className="mt-2 text-sm text-cocoa/80">{copy.home.featuredSubheading}</p>
            </div>

            <Button to="/shop" variant="secondary" size="md">
              <span>View All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Product Cards Grid with live data */}
          {productsLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-96 animate-pulse rounded-4xl bg-peach-light/60 p-4 opacity-70"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  price={Number(product.price)}
                  compareAtPrice={
                    product.compare_at_price ? Number(product.compare_at_price) : null
                  }
                  imageUrl={product.images?.[0] || '/placeholder-baby-wash.svg'}
                  categoryName={product.category?.name}
                  badge={product.is_featured ? 'Featured' : undefined}
                  stock={product.stock}
                  ratingAvg={statsMap[product.id]?.rating_avg}
                  ratingCount={statsMap[product.id]?.rating_count}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          4. SAME-DAY LAHORE DELIVERY BAND: Solid sage-light band with cloud dividers
          ========================================================================= */}
      <section className="relative my-8 overflow-hidden bg-sage-light py-16 md:my-16 md:py-24">
        {/* Cloud Divider on top of the band */}
        <div className="absolute -top-1 left-0 right-0">
          <CloudDivider fillColor="#FBF4EA" position="top" variant="soft-wave" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center md:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-pill bg-forest px-4 py-1.5 text-xs font-bold text-cream">
            <Clock className="h-3.5 w-3.5" />
            <span>Orders Before {cutoffTime} Hand-Delivered Today</span>
          </div>

          <h2 className="font-heading text-3xl font-bold tracking-tight text-cocoa sm:text-4xl md:text-5xl">
            {copy.home.sameDayBandHeading}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-cocoa/85 sm:text-lg">
            {copy.home.sameDayBandText} Every package is handled with utmost tenderness and
            delivered by our own internal team right to your door.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button to="/shop" variant="primary" size="lg">
              <span>{copy.common.orderNow}</span>
            </Button>
            <Button
              href={whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="lg"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ask on WhatsApp</span>
            </Button>
          </div>
        </div>

        {/* Cloud Divider on bottom of the band */}
        <div className="absolute -bottom-1 left-0 right-0">
          <CloudDivider fillColor="#FBF4EA" position="bottom" variant="soft-wave" />
        </div>
      </section>

      {/* =========================================================================
          5. WHY US SECTION: 3 short points, NO icon circles, clean colour blocks
          ========================================================================= */}
      <section id="why-us" className="py-12 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-10 text-center md:mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              Our Promise to You
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
              {copy.home.whyUsHeading}
            </h2>
          </div>

          {/* 3 Short Points: Solid soft color blocks, large radii, NO icon circles */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {copy.home.whyUsPoints.map((point, index) => {
              const blockColors = ['bg-sand', 'bg-peach-light', 'bg-sage-light'];
              return (
                <div
                  key={point.title}
                  className={`flex flex-col justify-between rounded-4xl p-8 ${blockColors[index % blockColors.length]}`}
                >
                  <div>
                    <span className="font-heading text-2xl font-black text-forest">
                      0{index + 1}
                    </span>
                    <h3 className="mt-3 font-heading text-xl font-bold text-cocoa">
                      {point.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-cocoa/80">
                      {point.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-cocoa">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                    <span>Nestora Guarantee</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. WHATSAPP CONTACT STRIP: Warm sand strip with direct link
          ========================================================================= */}
      <section className="py-10 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          <div className="rounded-4xl bg-sand p-8 text-center md:p-12">
            <span className="mb-3 inline-block rounded-pill bg-peach-light px-4 py-1 text-xs font-bold text-cocoa">
              Direct Mother Care Support
            </span>
            <h2 className="font-heading text-2xl font-bold text-cocoa sm:text-3xl md:text-4xl">
              {copy.home.whatsAppStripHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cocoa/80 sm:text-base">
              {copy.home.whatsAppStripText} Need advice on baby sizing, product suitability, or
              immediate delivery status? We are always here to help.
            </p>
            <div className="mt-6 flex justify-center">
              <Button
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="lg"
              >
                <MessageCircle className="h-5 w-5" />
                <span>
                  {copy.home.whatsAppButton} ({whatsAppNumber})
                </span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
