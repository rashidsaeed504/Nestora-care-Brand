import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { copy } from '@/config/copy';
import { sampleProducts } from '@/data/sampleData';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';

export const Shop: React.FC = () => {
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

        <div className="mb-10 text-center sm:text-left">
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

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sampleProducts.map((product) => (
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
      </div>
    </div>
  );
};
