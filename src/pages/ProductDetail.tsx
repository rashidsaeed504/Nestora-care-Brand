import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag, Truck, ShieldCheck, Heart } from 'lucide-react';
import { sampleProducts } from '@/data/sampleData';
import { formatPKR } from '@/lib/format';
import { copy } from '@/config/copy';
import { brand } from '@/config/brand';
import { useCartStore } from '@/store/cart';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const product = sampleProducts.find((p) => p.slug === slug);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  if (!product) {
    return (
      <div className="bg-cream py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-cocoa">Product Not Found</h1>
        <p className="mt-2 text-sm text-cocoa/70">
          The product you are looking for does not exist.
        </p>
        <div className="mt-6">
          <Link to="/shop">
            <Button variant="primary" size="md">
              Return to Shop
            </Button>
          </Link>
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
        price: product.price,
        imageUrl: product.imageUrl,
        maxStock: product.stock,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="bg-cream py-8 md:py-16">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="mb-6">
          <Link to="/shop">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Shop</span>
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-14">
          {/* Left Column: Product Image inside Arch Mask in sage-light */}
          <div className="flex aspect-square w-full items-center justify-center rounded-b-4xl rounded-t-[4rem] bg-sage-light p-8">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          </div>

          {/* Right Column: Details & Purchasing Controls */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              {product.badge && (
                <div className="mb-3">
                  <Pill variant="forest" size="sm">
                    {product.badge}
                  </Pill>
                </div>
              )}

              <span className="text-xs font-semibold uppercase tracking-wider text-cocoa/60">
                {product.categoryName}
              </span>

              <h1 className="mt-2 font-heading text-2xl font-bold leading-tight text-cocoa sm:text-3xl md:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-heading text-3xl font-extrabold text-forest">
                  {formatPKR(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-base font-semibold text-cocoa/40 line-through">
                    {formatPKR(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="mt-6 text-sm leading-relaxed text-cocoa/80 md:text-base">
                {product.description}
              </p>
            </div>

            {/* Same-day Lahore Note (Strictly required by BRIEF Section 3) */}
            <div className="space-y-1.5 rounded-3xl bg-sand p-4 text-xs text-cocoa">
              <div className="flex items-center gap-2 text-sm font-bold text-forest">
                <Truck className="h-4 w-4" />
                <span>Same-day in Lahore</span>
              </div>
              <p className="text-cocoa/80">
                Order before 6:00 PM for doorstep hand-delivery today across all Lahore sectors.
              </p>
            </div>

            {/* Quantity and Add to Cart Button */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-cocoa/70">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-pill bg-sand px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-6 w-6 items-center justify-center font-bold text-cocoa hover:text-forest"
                  >
                    -
                  </button>
                  <span className="mx-3 text-sm font-bold text-cocoa">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-6 w-6 items-center justify-center font-bold text-cocoa hover:text-forest"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-medium text-cocoa/60">{product.stock} in stock</span>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
              >
                {justAdded ? (
                  <>
                    <Check className="h-5 w-5" />
                    <span>{copy.common.addedToCart}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" />
                    <span>{copy.common.addToCart}</span>
                  </>
                )}
              </Button>
            </div>

            {/* Trust Points */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-cocoa/75">
              <div className="flex items-center gap-2 rounded-2xl bg-peach-light/50 p-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
                <span>100% Authentic Guaranteed</span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-peach-light/50 p-2.5">
                <Heart className="h-4 w-4 shrink-0 text-forest" />
                <span>{brand.market.defaultPaymentMethod.toUpperCase()} (Cash on Delivery)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
