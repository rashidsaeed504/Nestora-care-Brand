import React, { useState, useEffect } from 'react';
import { Star, AlertCircle, Check } from 'lucide-react';
import { StarRating } from '@/components/reviews/StarRating';
import { Button } from '@/components/ui/Button';
import type { PublicReview } from '@/types/database';

export interface ReviewFormProps {
  existingReview?: PublicReview | null;
  onSubmit: (rating: number, title?: string, body?: string) => Promise<{ success: boolean; error?: string }>;
  isSubmitting?: boolean;
  onSuccess?: () => void;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({
  existingReview,
  onSubmit,
  isSubmitting = false,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(existingReview?.rating || 0);
  const [title, setTitle] = useState<string>(existingReview?.title || '');
  const [body, setBody] = useState<string>(existingReview?.body || '');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setTitle(existingReview.title || '');
      setBody(existingReview.body || '');
    }
  }, [existingReview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating from 1 to 5.');
      return;
    }

    setError(null);
    const result = await onSubmit(rating, title.trim() || undefined, body.trim() || undefined);

    if (result.success) {
      setSuccessMessage(
        existingReview ? 'Your review has been updated!' : 'Thank you! Your review has been published.'
      );
      setTimeout(() => {
        setSuccessMessage(null);
        onSuccess?.();
      }, 2500);
    } else {
      setError(result.error || 'Failed to save review. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-sand p-6 text-cocoa md:p-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-heading text-lg font-bold text-cocoa">
            {existingReview ? 'Update Your Review' : 'Write a Product Review'}
          </h3>
          <p className="text-xs text-cocoa/70">
            Share your verified mother &amp; baby care experience
          </p>
        </div>

        {existingReview && (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-sage-light px-3 py-1 text-xs font-bold text-forest">
            <Check className="h-3.5 w-3.5" />
            <span>Previously reviewed</span>
          </span>
        )}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl bg-[#F8D7DA] p-3 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl bg-sage-light p-3 text-xs font-semibold text-forest">
          <Check className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Star Rating Picker */}
      <div className="mb-6">
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-cocoa/80">
          Rating (Required)
        </label>
        <StarRating
          rating={rating}
          interactive
          size="lg"
          onChange={(newRating) => {
            setRating(newRating);
            if (error) setError(null);
          }}
          label="Choose 1 to 5 stars"
        />
        {rating === 0 && (
          <p className="mt-1.5 text-xs text-cocoa/60">Click or use arrow keys to pick stars</p>
        )}
      </div>

      {/* Title */}
      <div className="mb-4">
        <div className="flex items-center justify-between pb-1.5">
          <label
            htmlFor="review-title"
            className="text-xs font-bold uppercase tracking-wider text-cocoa/80"
          >
            Review Title (Optional)
          </label>
          <span className="text-[11px] text-cocoa/60">{title.length} / 100</span>
        </div>
        <input
          id="review-title"
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Gentle on baby's sensitive skin"
          className="w-full rounded-2xl bg-cream px-4 py-3 text-sm font-medium text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        />
      </div>

      {/* Review Body */}
      <div className="mb-6">
        <div className="flex items-center justify-between pb-1.5">
          <label
            htmlFor="review-body"
            className="text-xs font-bold uppercase tracking-wider text-cocoa/80"
          >
            Review Details (Optional)
          </label>
          <span className="text-[11px] text-cocoa/60">{body.length} / 1000</span>
        </div>
        <textarea
          id="review-body"
          value={body}
          maxLength={1000}
          rows={4}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell other parents about the texture, scent, or how it helped your baby..."
          className="w-full rounded-2xl bg-cream p-4 text-sm font-medium text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest resize-none"
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting || rating === 0}
          icon={<Star className="h-4 w-4" />}
        >
          <span>{isSubmitting ? 'Saving...' : existingReview ? 'Update Review' : 'Submit Review'}</span>
        </Button>
      </div>
    </form>
  );
};
