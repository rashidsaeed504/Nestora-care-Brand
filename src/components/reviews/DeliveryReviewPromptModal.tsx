import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Heart, Sparkles } from 'lucide-react';
import { useDeliveryReviewPrompt } from '@/hooks/useDeliveryReviewPrompt';
import { StarRating } from '@/components/reviews/StarRating';
import { Button } from '@/components/ui/Button';

export const DeliveryReviewPromptModal: React.FC = () => {
  const {
    isOpen,
    activeGroup,
    submitting,
    submitted,
    dismiss,
    submitRatings,
  } = useDeliveryReviewPrompt();

  const [ratings, setRatings] = useState<Record<string, { rating: number; body?: string }>>({});
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  // Store previously focused element and manage focus trap
  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElementRef.current = document.activeElement as HTMLElement;

      // Focus first interactive control in modal
      const timer = setTimeout(() => {
        const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
          'button, [tabindex="0"], input, textarea'
        );
        firstFocusable?.focus();
      }, 50);

      // Lock body scroll
      document.body.style.overflow = 'hidden';

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        previouslyFocusedElementRef.current?.focus();
      };
    }
  }, [isOpen]);

  // Handle ESC key and focus trapping
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismiss();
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
  }, [isOpen, dismiss]);

  if (!isOpen || !activeGroup) {
    return null;
  }

  const handleRatingChange = (productId: string, rating: number) => {
    setRatings((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        rating,
      },
    }));
  };

  const handleCommentChange = (productId: string, body: string) => {
    setRatings((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        rating: prev[productId]?.rating || 5,
        body,
      },
    }));
  };

  const hasAnyRated = Object.values(ratings).some((r) => r.rating > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRatings(ratings);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/40 transition-opacity motion-reduce:transition-none"
    >
      <div
        ref={modalRef}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-4xl bg-cream p-6 shadow-floating text-cocoa md:p-8"
      >
        {/* Close Button ("X" dismisses and marks prompt seen) */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close review dialog"
          className="absolute right-4 top-4 flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full bg-sand text-cocoa/70 transition-colors hover:bg-peach-light hover:text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          /* Thank You State */
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-sage-light text-forest">
              <Check className="h-8 w-8" />
            </div>
            <h3 className="font-heading text-2xl font-bold text-cocoa">Thank You!</h3>
            <p className="mt-2 text-sm text-cocoa/80">
              Your feedback helps Lahore parents find genuine, trusted care for their babies and families.
            </p>
          </div>
        ) : (
          /* Review Prompt Content */
          <form onSubmit={handleSubmit}>
            <div className="mb-6 pr-8">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
                <Sparkles className="h-4 w-4" />
                <span>Doorstep Delivery Confirmed</span>
              </div>
              <h2
                id="delivery-modal-title"
                className="mt-1 font-heading text-xl font-bold leading-tight text-cocoa sm:text-2xl"
              >
                Your order #{activeGroup.orderNumber} was delivered. How were the products?
              </h2>
              <p className="mt-1 text-xs text-cocoa/75">
                Share a quick star rating for the items you received. You can review any time from Account → Reviews.
              </p>
            </div>

            {/* List of Products in Delivered Order */}
            <div className="space-y-5">
              {activeGroup.items.map((item) => {
                const currentRating = ratings[item.r_product_id]?.rating || 0;
                const currentComment = ratings[item.r_product_id]?.body || '';

                return (
                  <div
                    key={item.r_product_id}
                    className="rounded-3xl bg-sand p-4 text-cocoa"
                  >
                    <div className="flex items-center gap-3">
                      {/* Product Arch Image Thumbnail */}
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-b-xl rounded-t-2xl bg-sage-light p-1">
                        <img
                          src={item.r_image || '/placeholder-baby-wash.svg'}
                          alt={item.r_product_name}
                          width={64}
                          height={64}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex-1">
                        <h4 className="font-heading text-sm font-bold text-cocoa line-clamp-1">
                          {item.r_product_name}
                        </h4>
                        <div className="mt-1">
                          <StarRating
                            rating={currentRating}
                            interactive
                            size="md"
                            onChange={(r) => handleRatingChange(item.r_product_id, r)}
                            label={`Rate ${item.r_product_name}`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Optional Quick Comment */}
                    {currentRating > 0 && (
                      <div className="mt-3 pt-2">
                        <input
                          type="text"
                          value={currentComment}
                          maxLength={300}
                          onChange={(e) => handleCommentChange(item.r_product_id, e.target.value)}
                          placeholder="Optional notes on texture, scent, or quality..."
                          className="w-full rounded-xl bg-cream px-3 py-2 text-xs font-medium text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col items-start gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={dismiss}
                  disabled={submitting}
                >
                  <span>Maybe later</span>
                </Button>
                <span className="pl-2 text-[10px] text-cocoa/60">
                  You can review any time from Account → Reviews.
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting || !hasAnyRated}
                icon={<Heart className="h-4 w-4" />}
              >
                <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
