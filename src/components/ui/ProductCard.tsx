import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Star } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { copy } from '@/config/copy';
import { Pill } from '@/components/ui/Pill';

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  imageUrl: string;
  categoryName?: string;
  badge?: string;
  stock?: number;
  ratingAvg?: number | null;
  ratingCount?: number;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  slug,
  price,
  compareAtPrice,
  imageUrl,
  categoryName,
  badge,
  stock = 10,
  ratingAvg,
  ratingCount = 0,
  className = '',
}) => {
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem(
      {
        id,
        name,
        slug,
        price,
        imageUrl,
        maxStock: stock,
      },
      1
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-4xl bg-peach-light p-4 transition-transform duration-200 hover:-translate-y-1 ${className}`}
    >
      {/* Product Image inside Arch Mask in sage-light */}
      <Link
        to={`/product/${slug}`}
        className="block overflow-hidden rounded-b-2xl rounded-t-[3rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-b-2xl rounded-t-[3rem] bg-sage-light p-4">
          {badge && (
            <div className="absolute left-3 top-3 z-10">
              <Pill variant="forest" size="xs">
                {badge}
              </Pill>
            </div>
          )}

          <img
            src={imageUrl}
            alt={name}
            width={300}
            height={300}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Product Details */}
      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          {categoryName && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-cocoa/85">
              {categoryName}
            </span>
          )}

          <h3 className="mt-1 line-clamp-2 font-heading text-base font-bold leading-snug text-cocoa">
            <Link
              to={`/product/${slug}`}
              className="rounded hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              {name}
            </Link>
          </h3>

          {ratingCount > 0 && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <Star className="h-3.5 w-3.5 fill-forest text-forest" />
              <span className="font-bold text-forest">
                {ratingAvg ? Number(ratingAvg).toFixed(1) : '5.0'}
              </span>
              <span className="text-cocoa/60">({ratingCount})</span>
            </div>
          )}
        </div>

        {/* Price & Add to Cart Pill Button */}
        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-col">
            <span className="font-heading text-lg font-bold text-forest">{formatPKR(price)}</span>
            {compareAtPrice && compareAtPrice > price && (
              <span className="text-xs font-semibold text-cocoa/75 line-through">
                {formatPKR(compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            aria-label={justAdded ? copy.common.addedToCart : `Add to Cart: ${name}`}
            className={`inline-flex select-none items-center gap-1.5 rounded-pill px-4 py-2 text-xs font-bold transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
              justAdded
                ? 'scale-95 bg-forest text-cream'
                : 'bg-forest text-cream hover:bg-forest/90 active:scale-95'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.common.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.common.addToCart}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
