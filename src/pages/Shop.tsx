import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { copy } from '@/config/copy';
import { useCategories, useProducts } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const Shop: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { categories } = useCategories();
  const { products, loading: productsLoading } = useProducts({
    categorySlug: selectedCategory || undefined,
  });

  // Filter products by search query
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const query = searchQuery.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query)) ||
        (p.category?.name && p.category.name.toLowerCase().includes(query))
    );
  }, [products, searchQuery]);

  const productIds = useMemo(() => filteredProducts.map((p) => p.id), [filteredProducts]);
  const { statsMap } = useReviewStats(productIds);

  return (
    <div className="bg-cream py-8 md:py-16">
      <SEOHead
        title="Shop Mother & Baby Care Products | Lahore"
        description="Browse gentle baby skincare, organic cotton diapers, soothing formula, and mother maternity care essentials with same-day hand delivery in Lahore."
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Shop', item: '/shop' },
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Breadcrumb / Back button */}
        <div className="mb-6">
          <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.backToHome}</span>
          </Button>
        </div>

        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest">
              Lahore Same-Day Delivery
            </span>
            <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
              {copy.nav.shop}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-cocoa/80">
              Thoughtfully curated mother and baby essentials delivered directly by our own Lahore
              team.
            </p>
          </div>

          {/* Simple Search Input */}
          <div className="relative w-full max-w-md">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa/45">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wipes, wash, formula, butter..."
              className="w-full rounded-2xl border-none bg-sand py-3 pl-11 pr-10 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa/40 hover:text-cocoa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills: Solid color blocks, no borders */}
        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className={`rounded-pill px-4 py-2 text-xs font-bold transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95 ${
                selectedCategory === null
                  ? 'bg-forest text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              All Essentials
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.slug)}
                className={`rounded-pill px-4 py-2 text-xs font-bold transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95 ${
                  selectedCategory === c.slug
                    ? 'bg-forest text-cream'
                    : 'bg-sand text-cocoa hover:bg-peach-light'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Product Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-4xl bg-peach-light/60 p-4 opacity-70"
              />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                compareAtPrice={product.compare_at_price ? Number(product.compare_at_price) : null}
                imageUrl={product.images?.[0] || '/placeholder-baby-wash.svg'}
                categoryName={product.category?.name}
                badge={product.is_featured ? 'Featured' : undefined}
                stock={product.stock}
                ratingAvg={statsMap[product.id]?.rating_avg}
                ratingCount={statsMap[product.id]?.rating_count}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-12 text-center">
            <h3 className="font-heading text-xl font-bold text-cocoa">
              {searchQuery ? `No essentials matching "${searchQuery}"` : 'No products found'}
            </h3>
            <p className="mt-2 text-sm text-cocoa/70">
              {searchQuery
                ? 'Try checking for typos or searching for a broader term.'
                : 'There are currently no active products in this category.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {searchQuery && (
                <Button variant="secondary" size="md" onClick={() => setSearchQuery('')}>
                  Clear Search
                </Button>
              )}
              {selectedCategory && (
                <Button variant="primary" size="md" onClick={() => setSelectedCategory(null)}>
                  Show All Essentials
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
