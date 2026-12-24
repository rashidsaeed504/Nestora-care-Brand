import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Heart, AlertCircle } from 'lucide-react';
import { StarRating } from '@/components/reviews/StarRating';
import { Button } from '@/components/ui/Button';
import { submitProductReview } from '@/lib/reviews';
import { useToast } from '@/hooks/useToast';

export interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  productImage?: string | null;
  existingReview?: {
    id?: string;
    rating: number;
    title?: string | null;
    body?: string | null;
  } | null;
  onSuccess?: () => void;
}

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  isOpen,
  onClose,
  productId,
  productName,
  productImage,
  existingReview,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [rating, setRating] = useState<number>(existingReview?.rating || 0);
  const [title, setTitle] = useState<string>(existingReview?.title || '');
  const [body, setBody] = useState<string>(existingReview?.body || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  // Synchronize initial state when modal opens or existingReview changes
  useEffect(() => {
    if (isOpen) {
      setRating(existingReview?.rating || 0);
      setTitle(existingReview?.title || '');
      setBody(existingReview?.body || '');
      setError(null);
    }
  }, [isOpen, existingReview]);

  // Focus trap and body scroll lock
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElementRef.current = document.activeElement as HTMLElement;

      const timer = setTimeout(() => {
        const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
          'button, [tabindex="0"], input, textarea'
        );
        firstFocusable?.focus();
      }, 50);

      document.body.style.overflow = 'hidden';

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        previouslyFocusedElementRef.current?.focus();
      };
    }
  }, [isOpen]);

  // Handle ESC and Tab trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex="0"], input:not([disabled]), textarea:not([disabled])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isEdit = Boolean(existingReview && existingReview.rating > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const result = await submitProductReview({
      productId,
      rating,
      title: title.trim() || null,
      body: body.trim() || null,
    });

    setSubmitting(false);

    if (result.success) {
      showToast(
        isEdit ? 'Your review has been updated' : 'Thank you! Your review was submitted',
        'success'
      );
      window.dispatchEvent(new CustomEvent('nestora_review_updated', { detail: { productId } }));
      onSuccess?.();
      onClose();
    } else {
      setError(result.error || 'Failed to submit review. Please try again.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/40 transition-opacity"
    >
      <div
        ref={modalRef}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-4xl bg-cream p-6 shadow-floating text-cocoa md:p-8"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close review dialog"
          className="absolute right-4 top-4 flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full bg-sand text-cocoa/70 transition-colors hover:bg-peach-light hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 pr-8">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
            <Heart className="h-4 w-4" />
            <span>Verified Customer Feedback</span>
          </div>
          <h2
            id="write-review-title"
            className="mt-1 font-heading text-xl font-bold leading-tight text-cocoa sm:text-2xl"
          >
            {isEdit ? 'Edit Your Review' : 'Write a Review'}
          </h2>
          <p className="mt-1 text-xs text-cocoa/75">
            Share your verified experience with other Lahore parents
          </p>
        </div>

        {/* Product Card Thumbnail in Arch Mask */}
        <div className="mb-6 flex items-center gap-3.5 rounded-3xl bg-sand p-3.5 sm:p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-b-xl rounded-t-2xl bg-sage-light p-1">
            <img
              src={productImage || '/placeholder-baby-wash.svg'}
              alt={productName}
              width={64}
              height={64}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading text-sm font-bold text-cocoa truncate">
              {productName}
            </h3>
            <p className="mt-0.5 text-xs text-forest font-semibold">
              Delivered Essential
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Star Rating Picker */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-cocoa/80">
              Rating <span className="text-forest">*</span>
            </label>
            <div className="rounded-2xl bg-sand p-3.5 inline-block">
              <StarRating
                rating={rating}
                interactive
                size="lg"
                onChange={(newRating) => {
                  setRating(newRating);
                  if (error) setError(null);
                }}
                label={`Select rating for ${productName}`}
              />
            </div>
          </div>

          {/* Review Title */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cocoa/80">
              Title <span className="text-cocoa/50 font-normal lowercase">(optional)</span>
            </label>
            <input
              type="text"
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Wonderfully gentle on newborn skin"
              className="w-full rounded-2xl bg-sand px-4 py-3 text-xs font-semibold text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            />
          </div>

          {/* Review Body */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cocoa/80">
              Review Details <span className="text-cocoa/50 font-normal lowercase">(optional)</span>
            </label>
            <textarea
              rows={4}
              value={body}
              maxLength={1000}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Tell other parents about texture, scent, packaging, or how your baby responded..."
              className="w-full resize-none rounded-2xl bg-sand p-4 text-xs font-medium text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            />
            <div className="mt-1 text-right text-[11px] text-cocoa/50">
              {body.length}/1000
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onClose}
              disabled={submitting}
            >
              <span>Cancel</span>
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || rating === 0}
              icon={isEdit ? <Check className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
            >
              <span>{submitting ? 'Submitting...' : isEdit ? 'Update Review' : 'Submit Review'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
