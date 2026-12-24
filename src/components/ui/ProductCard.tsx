import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Star } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import { useCartStore } from '@/store/cart';
import { copy } from '@/config/copy';
import { Pill } from '@/components/ui/Pill';
import { Button } from '@/components/ui/Button';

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
  compactOnMobile?: boolean;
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
  compactOnMobile = false,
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
      className={`group relative flex min-w-0 flex-col justify-between rounded-4xl bg-peach-light ${
        compactOnMobile ? 'p-3 sm:p-4' : 'p-4'
      } transition-transform duration-200 hover:-translate-y-1 ${className}`}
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

          <h3
            className={`mt-1 line-clamp-2 break-words font-heading font-bold leading-snug text-cocoa ${
              compactOnMobile ? 'text-sm sm:text-base' : 'text-base'
            }`}
          >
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
        <div
          className={`mt-3 pt-1 ${
            compactOnMobile
              ? 'flex flex-col items-stretch gap-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-2'
              : 'mt-4 flex items-center justify-between gap-2'
          }`}
        >
          <div className="flex flex-col">
            <span
              className={`font-heading font-bold text-forest ${
                compactOnMobile ? 'text-base sm:text-lg' : 'text-lg'
              }`}
            >
              {formatPKR(price)}
            </span>
            {compareAtPrice && compareAtPrice > price && (
              <span className="text-xs font-semibold text-cocoa/75 line-through">
                {formatPKR(compareAtPrice)}
              </span>
            )}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className={compactOnMobile ? 'w-full !px-3 sm:w-auto sm:!px-4' : ''}
            aria-label={
              stock <= 0
                ? `${name} is out of stock`
                : justAdded
                  ? copy.common.addedToCart
                  : `Add to Cart: ${name}`
            }
            leadingIcon={
              stock <= 0 ? undefined : justAdded ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              )
            }
          >
            {stock <= 0
              ? copy.common.outOfStock
              : justAdded
                ? copy.common.addedToCart
                : copy.common.addToCart}
          </Button>
        </div>
      </div>
    </article>
  );
};
