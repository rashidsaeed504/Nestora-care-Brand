import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface ArchTileProps {
  title: string;
  description?: string;
  itemCount?: number;
  shapeVariant: 'arch-top' | 'arch-bottom';
  bgColor?: 'sage-light' | 'peach-light' | 'sand' | 'peach';
  icon?: React.ReactNode;
  to?: string;
  onClick?: () => void;
  className?: string;
}

export const ArchTile: React.FC<ArchTileProps> = ({
  title,
  description,
  itemCount,
  shapeVariant,
  bgColor = 'sage-light',
  icon,
  to = '/shop',
  onClick,
  className = '',
}) => {
  // Shape alternates arch (round top) vs inverted arch (round bottom) so category grid is organic
  const shapeClass =
    shapeVariant === 'arch-top'
      ? 'rounded-t-[3.5rem] rounded-b-3xl'
      : 'rounded-t-3xl rounded-b-[3.5rem]';

  const bgClasses: Record<string, string> = {
    'sage-light': 'bg-sage-light text-cocoa',
    'peach-light': 'bg-peach-light text-cocoa',
    sand: 'bg-sand text-cocoa',
    peach: 'bg-peach text-cocoa',
  };

  const content = (
    <div
      className={`group relative flex flex-col justify-between p-6 transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 md:p-8 ${shapeClass} ${
        bgClasses[bgColor] || bgClasses['sage-light']
      } ${className}`}
    >
      {/* Top row: Icon / Badge & Link Arrow */}
      <div className="flex items-start justify-between">
        {icon ? (
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream/70 text-cocoa transition-transform group-hover:scale-105">
            {icon}
          </div>
        ) : (
          <div className="h-10" />
        )}

        <div className="flex h-10 w-10 items-center justify-center rounded-pill bg-cream/80 text-cocoa transition-colors group-hover:bg-forest group-hover:text-cream">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>

      {/* Bottom row: Text & Count */}
      <div className="mt-8">
        {itemCount !== undefined && (
          <span className="text-xs font-semibold uppercase tracking-wider text-cocoa/60">
            {itemCount} {itemCount === 1 ? 'essential' : 'essentials'}
          </span>
        )}
        <h3 className="mt-1 font-heading text-xl font-bold tracking-tight text-cocoa md:text-2xl">
          {title}
        </h3>
        {description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-cocoa/75 md:text-sm">
            {description}
          </p>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
      >
        {content}
      </Link>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      className="block cursor-pointer rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
    >
      {content}
    </div>
  );
};
