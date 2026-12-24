import React, { useState, useMemo } from 'react';
import { brand } from '@/config/brand';
import { useCategories, useProducts, useSettings, useHomepageBestsellers } from '@/hooks/useData';
import { buildWhatsAppLink } from '@/lib/format';
import { SEOHead } from '@/components/seo/SEOHead';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoriesSection } from '@/components/home/CategoriesSection';
import { EverydayNeedsSection } from '@/components/home/EverydayNeedsSection';
import { BestsellersSection } from '@/components/home/BestsellersSection';
import { MomCareSection } from '@/components/home/MomCareSection';
import { PromiseSection } from '@/components/home/PromiseSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { FeaturedEssentialsSection } from '@/components/home/FeaturedEssentialsSection';
import { SameDayDeliveryCtaSection } from '@/components/home/SameDayDeliveryCtaSection';
import { CustomerReviewsSection } from '@/components/home/CustomerReviewsSection';
import { BrandNoteSection } from '@/components/home/BrandNoteSection';
import { FaqSection } from '@/components/home/FaqSection';
import { InstagramFeedSection } from '@/components/home/InstagramFeedSection';
import { WhatsAppSupportSection } from '@/components/home/WhatsAppSupportSection';

export const Home: React.FC = () => {
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { settings } = useSettings();

  // 05. Bestsellers
  const {
    products: bestsellerProducts,
    isBestsellers,
    loading: bestsellersLoading,
    error: bestsellersError,
  } = useHomepageBestsellers(8);

  // 06. Mother Care Products
  const {
    products: momProducts,
    loading: momLoading,
    error: momError,
  } = useProducts({ categorySlug: 'mother-care' });

  // 09. Featured Essentials
  const {
    products: featuredProducts,
    loading: featuredLoading,
    error: featuredError,
  } = useProducts({ featuredOnly: true });

  // Tracking rendered product IDs to guarantee zero duplicates across sections 05, 06, and 09
  const [bestsellerProductIds, setBestsellerProductIds] = useState<string[]>([]);
  const [momProductIds, setMomProductIds] = useState<string[]>([]);

  const combinedExcludedIds = useMemo(() => {
    return [...bestsellerProductIds, ...momProductIds];
  }, [bestsellerProductIds, momProductIds]);

  const whatsAppNumber = settings?.whatsapp_number || brand.contact.defaultWhatsApp;
  const whatsAppLink = buildWhatsAppLink(
    whatsAppNumber,
    'Hi Nestora, I would like to order mother & baby care essentials.'
  );

  return (
    <div className="bg-cream">
      <SEOHead
        title="Mother & Baby Care Lahore | Same-Day Delivery"
        description="Mother and baby care essentials delivered same-day in Lahore. Gentle baby wash, wipes, maternity butter, and formula with Cash on Delivery."
      />

      {/* 02. Hero Section */}
      <HeroSection whatsAppLink={whatsAppLink} />

      {/* 03. Mobile-Only Shop by Category (linked to Admin → Mobile Categories) */}
      <CategoriesSection
        categories={categories}
        loading={categoriesLoading}
        error={categoriesError}
      />

      {/* 04. PC-Only Shop by Everyday Needs (linked to Admin → PC Everyday Needs) */}
      <EverydayNeedsSection
        categories={categories}
        loading={categoriesLoading}
        error={categoriesError}
      />

      {/* 05. Bestsellers (or New Arrivals per Honest Title rule) */}
      <BestsellersSection
        products={bestsellerProducts}
        isBestsellers={isBestsellers}
        loading={bestsellersLoading}
        error={bestsellersError}
        onRenderedProductIds={setBestsellerProductIds}
      />

      {/* 06. A Little Care for Mom Too */}
      <MomCareSection
        products={momProducts}
        loading={momLoading}
        error={momError}
        excludedProductIds={bestsellerProductIds}
        onRenderedProductIds={setMomProductIds}
      />

      {/* 07. The Nestora Promise */}
      <PromiseSection />

      {/* 08. How Nestora Works */}
      <HowItWorksSection />

      {/* 09. Featured Essentials */}
      <FeaturedEssentialsSection
        products={featuredProducts}
        loading={featuredLoading}
        error={featuredError}
        excludedProductIds={combinedExcludedIds}
      />

      {/* 10. Same-Day Delivery CTA */}
      <SameDayDeliveryCtaSection settings={settings} />

      {/* 11. Customer Reviews (auto-hides if < 3 real reviews) */}
      <CustomerReviewsSection />

      {/* 12. A Note from Nestora */}
      <BrandNoteSection />

      {/* 13. Frequently Asked Questions */}
      <FaqSection whatsAppLink={whatsAppLink} />

      {/* 14. Instagram Feed (auto-hides until 6 photos & handle set) */}
      <InstagramFeedSection />

      {/* 15. WhatsApp Support CTA */}
      <WhatsAppSupportSection whatsAppNumber={whatsAppNumber} />
    </div>
  );
};
