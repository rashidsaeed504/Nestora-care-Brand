import React, { useState } from 'react';
import { Star } from 'lucide-react';

export interface StarRatingProps {
  rating: number; // 0 to 5 (can be fractional in display mode)
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  label?: string;
  className?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 'md',
  interactive = false,
  onChange,
  label = 'Product rating',
  className = '',
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSize = sizeClasses[size];
  const activeRating = hoverRating !== null ? hoverRating : rating;

  if (!interactive) {
    return (
      <div
        className={`inline-flex items-center gap-1 ${className}`}
        aria-label={`${rating.toFixed(1)} out of ${maxStars} stars`}
      >
        {Array.from({ length: maxStars }, (_, i) => {
          const starNumber = i + 1;
          const isFilled = activeRating >= starNumber;
          const isHalf = !isFilled && activeRating >= starNumber - 0.5;

          return (
            <div key={i} className="relative inline-block">
              {/* Empty background star */}
              <Star className={`${starSize} text-cocoa/20 fill-cocoa/10`} />

              {/* Filled foreground star */}
              {(isFilled || isHalf) && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isFilled ? '100%' : '50%' }}
                >
                  <Star className={`${starSize} fill-forest text-forest`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Interactive Star Rating Picker
  const handleKeyDown = (e: React.KeyboardEvent, star: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(maxStars, star + 1);
      onChange?.(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = Math.max(1, star - 1);
      onChange?.(prev);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange?.(star);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex items-center gap-1.5 ${className}`}
      onMouseLeave={() => setHoverRating(null)}
    >
      {Array.from({ length: maxStars }, (_, i) => {
        const star = i + 1;
        const isFilled = activeRating >= star;

        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            tabIndex={rating === star || (rating === 0 && star === 1) ? 0 : -1}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHoverRating(star)}
            onFocus={() => setHoverRating(star)}
            onBlur={() => setHoverRating(null)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            className="group flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full p-1.5 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Star
              className={`${starSize} transition-colors ${
                isFilled
                  ? 'fill-forest text-forest'
                  : 'fill-cocoa/10 text-cocoa/20 group-hover:fill-forest/30'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
