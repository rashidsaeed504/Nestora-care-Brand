import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag, Truck, ShieldCheck, Heart } from 'lucide-react';
import { useProduct, useSettings, useCategories } from '@/hooks/useData';
import { formatPKR, formatCutoffTime } from '@/lib/format';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { useCartStore } from '@/store/cart';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { SEOHead } from '@/components/seo/SEOHead';
import { ProductReviewsSection } from '@/components/reviews/ProductReviewsSection';
import { RecommendedProductsSection } from '@/components/products/RecommendedProductsSection';

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { product, loading } = useProduct(slug);
  const { categories } = useCategories();
  const { settings } = useSettings();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  // Reset quantity & added state when navigating to a recommended product
  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [slug]);

  // Find parent category if the product belongs to a subcategory
  const parentCategory = useMemo(() => {
    if (!product?.category?.parent_id) return null;
    return categories.find((c) => c.id === product.category?.parent_id) || null;
  }, [product?.category, categories]);

  const cutoffTime = formatCutoffTime(settings?.same_day_cutoff);

  if (loading) {
    return (
      <div className="bg-cream py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-b-4xl rounded-t-[4rem] bg-sage-light/60" />
            <div className="space-y-4">
              <div className="h-6 w-32 animate-pulse rounded-pill bg-sand" />
              <div className="h-10 w-3/4 animate-pulse rounded-2xl bg-sand" />
              <div className="h-8 w-24 animate-pulse rounded-2xl bg-sand" />
              <div className="h-32 animate-pulse rounded-3xl bg-sand/60" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-cream py-16 text-center md:py-24">
        <SEOHead
          title="Product Not Found | Nestora"
          description="This product could not be found on Nestora."
        />
        <div className="mx-auto max-w-lg px-4">
          <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-t-full rounded-b-3xl bg-peach-light font-heading text-2xl font-extrabold text-forest">
            404
          </div>
          <h1 className="font-heading text-3xl font-bold text-cocoa">Product Not Found</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa/80 sm:text-base">
            The product you are looking for does not exist or is no longer available.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button to="/shop" variant="primary" size="md">
              Browse Shop
            </Button>
            <Button to="/" variant="sand" size="md">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        imageUrl: product.images?.[0] || '/placeholder-baby-wash.svg',
        maxStock: product.stock,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const productPrice = Number(product.price);
  const comparePrice = product.compare_at_price ? Number(product.compare_at_price) : null;

  return (
    <div className="bg-cream py-8 md:py-16">
      <SEOHead
        title={product.name}
        description={
          product.description || `${product.name} - genuine mother and baby care in Lahore.`
        }
        ogImage={product.images?.[0]}
        ogType="product"
        product={{
          name: product.name,
          description: product.description || undefined,
          image: product.images?.[0],
          price: Number(product.price),
          sku: product.id,
          inStock: product.stock > 0,
        }}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Shop', item: '/shop' },
          ...(parentCategory
            ? [{ name: parentCategory.name, item: `/category/${parentCategory.slug}` }]
            : []),
          ...(product.category
            ? [{ name: product.category.name, item: `/category/${product.category.slug}` }]
            : []),
          { name: product.name, item: `/product/${product.slug}` },
        ]}
      />
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="mb-6">
          <Button to="/shop" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>Back to Shop</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-14">
          {/* Left Column: Product Image inside Arch Mask in sage-light */}
          <div className="flex aspect-square w-full items-center justify-center rounded-b-4xl rounded-t-[4rem] bg-sage-light p-8">
            <img
              src={product.images?.[0] || '/placeholder-baby-wash.svg'}
              alt={product.name}
              width={500}
              height={500}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>

          {/* Right Column: Details & Purchasing Controls */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              {product.is_featured && (
                <div className="mb-3">
                  <Pill variant="forest" size="sm">
                    Featured Essential
                  </Pill>
                </div>
              )}

              {product.category && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cocoa/60">
                  {parentCategory && (
                    <>
                      <Link
                        to={`/category/${parentCategory.slug}`}
                        className="transition-colors hover:text-forest"
                      >
                        {parentCategory.name}
                      </Link>
                      <span className="opacity-40">›</span>
                    </>
                  )}
                  <Link
                    to={`/category/${product.category.slug}`}
                    className="transition-colors hover:text-forest"
                  >
                    {product.category.name}
                  </Link>
                </div>
              )}

              <h1 className="mt-2 font-heading text-2xl font-bold leading-tight text-cocoa sm:text-3xl md:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-heading text-3xl font-extrabold text-forest">
                  {formatPKR(productPrice)}
                </span>
                {comparePrice && comparePrice > productPrice && (
                  <span className="text-base font-semibold text-cocoa/40 line-through">
                    {formatPKR(comparePrice)}
                  </span>
                )}
              </div>

              {product.description && (
                <p className="mt-6 text-sm leading-relaxed text-cocoa/80 md:text-base">
                  {product.description}
                </p>
              )}
            </div>

            {/* Same-day Lahore Note (Strictly required by BRIEF Section 3) */}
            <div className="space-y-1.5 rounded-3xl bg-sand p-4 text-xs text-cocoa">
              <div className="flex items-center gap-2 text-sm font-bold text-forest">
                <Truck className="h-4 w-4" />
                <span>Same-day in Lahore</span>
              </div>
              <p className="text-cocoa/80">
                Order before {cutoffTime} for doorstep hand-delivery today across all Lahore
                sectors.
              </p>
            </div>

            {/* Quantity and Add to Cart Button */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-pill bg-sand px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-cocoa transition-colors hover:bg-cream hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    -
                  </button>
                  <span className="mx-3 min-w-[1.5rem] text-center text-sm font-bold text-cocoa">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-cocoa transition-colors hover:bg-cream hover:text-forest disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-medium text-cocoa/60">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                leadingIcon={
                  justAdded ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <ShoppingBag className="h-5 w-5" />
                  )
                }
              >
                {justAdded ? copy.common.addedToCart : copy.common.addToCart}
              </Button>
            </div>

            {/* Trust Points */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-cocoa/75">
              <div className="flex items-center gap-2 rounded-2xl bg-peach-light/50 p-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
                <span>Gentle Everyday Essentials</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-peach-light/50 p-2.5">
                <Heart className="h-4 w-4 shrink-0 text-forest" />
                <span>{brand.market.defaultPaymentMethod.toUpperCase()} (Cash on Delivery)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <ProductReviewsSection
          productId={product.id}
          productName={product.name}
          productSlug={product.slug}
        />

        {/* Recommended Products tailored to the current product */}
        <RecommendedProductsSection currentProduct={product} categories={categories} />
      </div>
    </div>
  );
};
