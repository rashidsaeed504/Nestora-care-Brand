import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCategories, useProducts } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { copy } from '@/config/copy';
import { SEOHead } from '@/components/seo/SEOHead';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories } = useCategories();
  const { products, loading: productsLoading } = useProducts({
    categorySlug: slug,
  });

  const category = categories.find((c) => c.slug === slug);
  const categoryTitle = category ? category.name : 'Care Products';

  const productIds = useMemo(() => products.map((p) => p.id), [products]);
  const { statsMap } = useReviewStats(productIds);

  return (
    <div className="bg-cream py-10 md:py-16">
      <SEOHead
        title={`${categoryTitle} | Lahore`}
        description={
          category?.description ||
          `Gentle ${categoryTitle.toLowerCase()} essentials delivered same-day in Lahore.`
        }
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Shop', item: '/shop' },
          { name: categoryTitle, item: `/category/${slug}` },
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-6">
          <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.backToHome}</span>
          </Button>
        </div>

        <div className="mb-10 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">Category</span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
            {category ? category.name : 'Category'}
          </h1>
          {category?.description && (
            <p className="mt-2 max-w-2xl text-sm text-cocoa/80">{category.description}</p>
          )}
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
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
                categoryName={product.category?.name || category?.name}
                badge={product.is_featured ? 'Featured' : undefined}
                stock={product.stock}
                ratingAvg={statsMap[product.id]?.rating_avg}
                ratingCount={statsMap[product.id]?.rating_count}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-10 text-center">
            <p className="text-base font-semibold text-cocoa">
              No products available in this category yet.
            </p>
            <div className="mt-4">
              <Button to="/shop" variant="primary" size="md">
                Browse All Products
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
