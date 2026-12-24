import React, { useState } from 'react';
import { MessageSquare, LogIn, ShieldAlert, Sparkles } from 'lucide-react';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { useProductReviews } from '@/hooks/useProductReviews';
import { StarRating } from '@/components/reviews/StarRating';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { Button } from '@/components/ui/Button';

export interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  productSlug: string;
}

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({
  productId,
  productName,
  productSlug,
}) => {
  const { user } = useCustomerAuth();
  const {
    reviews,
    totalCount,
    stats,
    hasPurchased,
    customerReview,
    loading,
    submitting,
    submit,
  } = useProductReviews(productId);

  const [visibleCount, setVisibleCount] = useState(5);

  const avgRating = stats?.rating_avg ? Number(stats.rating_avg) : 0;
  const reviewCount = stats?.rating_count ?? totalCount;

  const visibleReviews = reviews.slice(0, visibleCount);
  const hasMore = visibleCount < reviews.length;

  return (
    <section id="reviews" className="mt-16 pt-12 md:mt-24 md:pt-16">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        {/* Section Header & Rating Summary */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest">
              <Sparkles className="h-4 w-4" />
              <span>Verified Customer Feedback</span>
            </div>
            <h2 className="mt-1 font-heading text-2xl font-bold text-cocoa sm:text-3xl">
              Customer Reviews for {productName}
            </h2>
          </div>

          {/* Rating Summary Card (honest: never show fake 5.0 when there are 0 reviews) */}
          <div className="flex items-center gap-4 rounded-3xl bg-sand p-4 px-6 text-cocoa">
            <div className="text-center">
              <span className="font-heading text-3xl font-extrabold text-forest">
                {reviewCount > 0 && avgRating > 0 ? avgRating.toFixed(1) : '—'}
              </span>
              {reviewCount > 0 && (
                <span className="text-xs font-semibold text-cocoa/60"> / 5</span>
              )}
            </div>
            <div className="flex flex-col">
              <StarRating rating={reviewCount > 0 ? avgRating : 0} size="md" />
              <span className="mt-0.5 text-xs font-semibold text-cocoa/75">
                {reviewCount > 0
                  ? `${reviewCount} verified review${reviewCount > 1 ? 's' : ''}`
                  : 'No reviews yet'}
              </span>
            </div>
          </div>
        </div>

        {/* Review Form or Purchase Prompt Container */}
        <div className="mb-12">
          {!user ? (
            /* Signed Out State */
            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-sand p-6 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-heading text-base font-bold text-cocoa">
                  Received this care item?
                </h3>
                <p className="mt-0.5 text-xs text-cocoa/75">
                  Sign in to review products you have received and share your care journey.
                </p>
              </div>
              <Button
                to={`/login?from=/product/${productSlug}#reviews`}
                variant="primary"
                size="sm"
                icon={<LogIn className="h-4 w-4" />}
              >
                <span>Sign in to review</span>
              </Button>
            </div>
          ) : !hasPurchased ? (
            /* Signed In, but NOT purchased / delivered */
            <div className="flex items-center gap-3.5 rounded-3xl bg-sage-light/60 p-5 text-cocoa">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage text-forest">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-heading text-sm font-bold text-forest">
                  Verified Purchase Policy
                </h4>
                <p className="mt-0.5 text-xs text-cocoa/80">
                  Only customers who received this product can review it. Once your order is delivered to your doorstep in Lahore, you can share your feedback here.
                </p>
              </div>
            </div>
          ) : (
            /* Signed In AND Verified Delivery */
            <ReviewForm
              existingReview={customerReview}
              onSubmit={submit}
              isSubmitting={submitting}
            />
          )}
        </div>

        {/* Reviews List */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-cocoa">
              Recent Reviews ({reviews.length})
            </h3>
          </div>

          {loading ? (
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-3xl bg-sand/60" />
              <div className="h-28 animate-pulse rounded-3xl bg-sand/60" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-4xl bg-sand/40 py-12 text-center text-cocoa">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-cocoa/60">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h4 className="mt-3 font-heading text-base font-bold text-cocoa">
                No reviews yet
              </h4>
              <p className="mt-1 max-w-sm text-xs text-cocoa/70">
                Be the first parent to share your care journey with this product after receiving your order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleReviews.map((rev) => (
                <ReviewCard key={rev.id} review={rev} />
              ))}

              {hasMore && (
                <div className="pt-4 text-center">
                  <Button
                    type="button"
                    variant="sand"
                    size="md"
                    onClick={() => setVisibleCount((c) => c + 5)}
                  >
                    <span>Show more reviews ({reviews.length - visibleCount} remaining)</span>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
