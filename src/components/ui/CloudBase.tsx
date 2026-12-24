import React from 'react';

export interface CloudBaseProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Shared flat cloud silhouette anchored to the bottom of CategoryTile.
 * Exact geometry from Addendum 5 / reference/category-tiles.html.
 * Fill reads CSS variable `--cloud` (flat color-mix of the tile background).
 */
export const CloudBase: React.FC<CloudBaseProps> = ({ className = '', style }) => (
  <svg
    className={`category-tile__cloud ${className}`.trim()}
    style={style}
    viewBox="0 0 200 84"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M0 84V46C0 37 7 30 16 30C18 19 28 12 39 14C46 5 59 2 69 8C77 2 91 2 99 10C108 4 123 5 130 14C140 10 152 14 156 23C171 22 182 30 182 42C192 42 200 49 200 58V84Z" />
  </svg>
);
