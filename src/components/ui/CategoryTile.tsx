import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CloudBase } from '@/components/ui/CloudBase';

export const CATEGORY_TILE_COLORS = [
  'var(--color-peach-light)', // #FBE3D2
  'var(--color-sage-light)',  // #D5E0CF
  'var(--color-peach)',       // #F6CDB5
  'var(--color-sand)',        // #F0E4D4
] as const;

// Exact crescent moon + small cloud brand illustration from reference/category-tiles.html
const FALLBACK_ILLUSTRATION_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 100'%3E%3Cpath d='M70 14a32 32 0 1 0 0 60a25 25 0 1 1 0-60z' fill='%234E6B4F'/%3E%3Ccircle cx='92' cy='22' r='3' fill='%23A9BFA3'/%3E%3Ccircle cx='104' cy='40' r='2' fill='%23A9BFA3'/%3E%3Cpath d='M14 84a10 10 0 0 1 6-18a14 14 0 0 1 26-4a11 11 0 0 1 4 22z' fill='%23FBF4EA'/%3E%3C/svg%3E";

export interface CategoryTileProps {
  /** Category or subcategory name displayed centered on the cloud */
  name: string;
  /** Destination route (e.g. /category/diapers-wipes). Omit for non-interactive preview mode. */
  to?: string;
  /** Resolved image URL (category.image_url or newest product image). Falls back to brand illustration if absent or broken. */
  imageUrl?: string | null;
  /** Optional explicit color index (0..3) when rendered outside a .category-tile-grid list (e.g. admin live preview). */
  colorIndex?: number;
  className?: string;
  onClick?: () => void;
}

/**
 * Shared CategoryTile component (Addendum 5).
 * Tall 3:4 true-arch tile, bottom-aligned product photo with multiply blend,
 * flat lighter-shade CloudBase, and centered 2-line label.
 * Flat colours only — zero borders, zero gradients, zero shadows, zero arrow chips.
 */
export const CategoryTile: React.FC<CategoryTileProps> = ({
  name,
  to,
  imageUrl,
  colorIndex,
  className = '',
  onClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // Reset error flag whenever imageUrl changes (e.g. admin preview swapping files)
  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showPhoto = Boolean(imageUrl && imageUrl.trim().length > 0 && !imgFailed);

  const tileStyle: React.CSSProperties | undefined =
    colorIndex !== undefined
      ? ({
          '--t': CATEGORY_TILE_COLORS[Math.abs(colorIndex) % CATEGORY_TILE_COLORS.length],
        } as React.CSSProperties)
      : undefined;

  const innerContent = (
    <>
      {showPhoto ? (
        <img
          src={imageUrl!}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="category-tile__img"
        />
      ) : (
        <img
          src={FALLBACK_ILLUSTRATION_URI}
          alt=""
          aria-hidden="true"
          className="category-tile__empty"
        />
      )}
      <CloudBase />
      <span className="category-tile__label">
        <span>{name}</span>
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        style={tileStyle}
        className={`category-tile ${className}`.trim()}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <div style={tileStyle} className={`category-tile ${className}`.trim()}>
      {innerContent}
    </div>
  );
};

/**
 * Flat sand arch skeleton matching CategoryTile's exact 3:4 aspect ratio and arch radius.
 * Prevents layout shift while category/image data loads.
 */
export const CategoryTileSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`category-tile-skeleton animate-pulse ${className}`.trim()}
  />
);
