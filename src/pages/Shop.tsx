import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { copy } from '@/config/copy';
import { useCategories, useProducts } from '@/hooks/useData';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';

export const Shop: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { categories } = useCategories();
  const { products, loading: productsLoading } = useProducts({
    categorySlug: selectedCategory || undefined,
  });

  return (
    <div className="bg-cream py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Breadcrumb / Back button */}
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>{copy.common.backToHome}</span>
            </Button>
          </Link>
        </div>

        <div className="mb-8 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Lahore Same-Day Delivery
          </span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
            {copy.nav.shop}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cocoa/80">
            Gentle essentials for mother and baby care, diapers, infant nutrition, and gentle skin
            care.
          </p>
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
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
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
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-12 text-center">
            <h3 className="font-heading text-xl font-bold text-cocoa">No products found</h3>
            <p className="mt-2 text-sm text-cocoa/70">
              There are currently no active products in this category.
            </p>
            <div className="mt-6">
              <Button variant="primary" size="md" onClick={() => setSelectedCategory(null)}>
                Show All Essentials
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
