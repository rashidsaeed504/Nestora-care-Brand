import React from 'react';
import { CheckCircle } from 'lucide-react';
import { StarRating } from '@/components/reviews/StarRating';
import type { PublicReview } from '@/types/database';

export interface ReviewCardProps {
  review: PublicReview;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const formattedDate = new Date(review.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="rounded-3xl bg-sand p-6 text-cocoa">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="font-heading text-sm font-bold text-cocoa">
            {review.reviewer_name}
          </span>
          <span className="inline-flex items-center gap-1 rounded-pill bg-sage-light px-2.5 py-0.5 text-[11px] font-bold text-forest">
            <CheckCircle className="h-3 w-3" />
            <span>Verified purchase</span>
          </span>
        </div>

        <time
          dateTime={review.created_at}
          className="text-xs font-medium text-cocoa/60"
        >
          {formattedDate}
        </time>
      </div>

      <div className="mb-3">
        <StarRating rating={review.rating} size="sm" />
      </div>

      {review.title && (
        <h4 className="mb-1.5 font-heading text-base font-bold text-cocoa">
          {review.title}
        </h4>
      )}

      {review.body && (
        <p className="text-sm leading-relaxed text-cocoa/80 whitespace-pre-line">
          {review.body}
        </p>
      )}
    </article>
  );
};
