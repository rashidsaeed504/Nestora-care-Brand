import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { sampleCategories, sampleProducts } from '@/data/sampleData';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { copy } from '@/config/copy';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = sampleCategories.find((c) => c.slug === slug);
  const filteredProducts = sampleProducts.filter((p) => !slug || p.categorySlug === slug);

  return (
    <div className="bg-cream py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>{copy.common.backToHome}</span>
            </Button>
          </Link>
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

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={product.price}
                compareAtPrice={product.compareAtPrice}
                imageUrl={product.imageUrl}
                categoryName={product.categoryName}
                badge={product.badge}
                stock={product.stock}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-10 text-center">
            <p className="text-base font-semibold text-cocoa">
              No products available in this category yet.
            </p>
            <div className="mt-4">
              <Link to="/shop">
                <Button variant="primary" size="md">
                  Browse All Products
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
