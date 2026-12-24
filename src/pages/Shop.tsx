import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { copy } from '@/config/copy';
import { useCategories, useProducts } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category');
  const urlQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);

  // Sync local search input when URL ?q= changes (e.g. from Navbar search)
  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value.trim()) {
          next.set('q', value);
        } else {
          next.delete('q');
        }
        return next;
      },
      { replace: true }
    );
  };

  const { categories } = useCategories();
  const { products, loading: productsLoading } = useProducts({
    categorySlug: selectedCategory || undefined,
  });

  const handleSelectCategory = (slug: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (slug) {
        next.set('category', slug);
      } else {
        next.delete('category');
      }
      return next;
    });
  };

  const topCategories = useMemo(() => {
    return categories
      .filter((c) => !c.parent_id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [categories]);

  // Find currently active category (could be top-level or subcategory)
  const activeCategory = useMemo(() => {
    if (!selectedCategory) return null;
    return categories.find((c) => c.slug === selectedCategory) || null;
  }, [selectedCategory, categories]);

  // Find parent category to display subcategory pill tray
  const activeParentAndChildren = useMemo(() => {
    if (!activeCategory) return null;
    if (!activeCategory.parent_id) {
      // It's a top-level parent
      const children = categories
        .filter((c) => c.parent_id === activeCategory.id)
        .sort((a, b) => a.sort_order - b.sort_order);
      return { parent: activeCategory, children };
    }
    // It's a subcategory: find its parent
    const parent = categories.find((c) => c.id === activeCategory.parent_id);
    if (!parent) return null;
    const children = categories
      .filter((c) => c.parent_id === parent.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    return { parent, children };
  }, [activeCategory, categories]);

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
          ...(activeCategory
            ? [{ name: activeCategory.name, item: `/shop?category=${activeCategory.slug}` }]
            : []),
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
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search wipes, wash, formula, butter..."
              className="w-full rounded-2xl border-none bg-sand py-3 pl-11 pr-10 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa/40 hover:text-cocoa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Grouped Category Filter: Solid color blocks, no borders */}
        {categories.length > 0 && (
          <div className="mb-8 space-y-3">
            {/* Top-Level Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectCategory(null)}
                className={`inline-flex min-h-11 items-center justify-center rounded-pill px-5 py-2.5 text-xs font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95 ${
                  !selectedCategory
                    ? 'bg-forest text-cream'
                    : 'bg-sand text-cocoa hover:bg-peach-light'
                }`}
              >
                All Essentials
              </button>

              {topCategories.map((parent) => {
                const children = categories.filter((c) => c.parent_id === parent.id);
                const isParentActive = selectedCategory === parent.slug;
                const hasActiveChild = children.some((child) => child.slug === selectedCategory);

                return (
                  <button
                    key={parent.id}
                    type="button"
                    onClick={() => handleSelectCategory(parent.slug)}
                    className={`inline-flex min-h-11 items-center justify-center rounded-pill px-5 py-2.5 text-xs font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest active:scale-95 ${
                      isParentActive
                        ? 'bg-forest text-cream'
                        : hasActiveChild
                          ? 'bg-peach-light text-forest'
                          : 'bg-sand text-cocoa hover:bg-peach-light'
                    }`}
                  >
                    {parent.name}
                    {children.length > 0 && (
                      <span className="ml-1.5 opacity-70">({children.length})</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Subcategories Tray: Opened for selected department */}
            {activeParentAndChildren && activeParentAndChildren.children.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-peach-light/40 p-3 sm:p-4">
                <span className="text-[11px] font-bold text-forest uppercase tracking-wider px-2">
                  {activeParentAndChildren.parent.name}:
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectCategory(activeParentAndChildren.parent.slug)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-pill px-4 py-2 text-xs font-bold transition-all ${
                    selectedCategory === activeParentAndChildren.parent.slug
                      ? 'bg-forest text-cream'
                      : 'bg-cream text-cocoa hover:bg-sand'
                  }`}
                >
                  All {activeParentAndChildren.parent.name}
                </button>
                {activeParentAndChildren.children.map((child) => {
                  const isChildActive = selectedCategory === child.slug;
                  return (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => handleSelectCategory(child.slug)}
                      className={`inline-flex min-h-11 items-center justify-center rounded-pill px-4 py-2 text-xs font-bold transition-all ${
                        isChildActive
                          ? 'bg-forest text-cream'
                          : 'bg-cream text-cocoa hover:bg-sand'
                      }`}
                    >
                      {child.name}
                    </button>
                  );
                })}
              </div>
            )}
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
                <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
                  Clear Search
                </Button>
              )}
              {selectedCategory && (
                <Button variant="secondary" size="sm" onClick={() => handleSelectCategory(null)}>
                  View All Categories
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
