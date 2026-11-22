import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Star,
  Package,
  User,
  CheckCircle2,
  Trash2,
  Edit3,
  AlertCircle,
  EyeOff,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import {
  fetchReviewableItems,
  fetchCustomerReviews,
  deleteCustomerReview,
} from '@/lib/reviews';
import type { ReviewableItem, CustomerReviewItem } from '@/types/database';
import { StarRating } from '@/components/reviews/StarRating';
import { WriteReviewModal } from '@/components/reviews/WriteReviewModal';
import { Button } from '@/components/ui/Button';
import { SEOHead } from '@/components/seo/SEOHead';
import { useToast } from '@/hooks/useToast';

export const CustomerReviews: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeOrdersCount, refreshPendingReviewsCount } = useCustomerAuth();
  const { showToast } = useToast();

  const [toReviewList, setToReviewList] = useState<ReviewableItem[]>([]);
  const [myReviewsList, setMyReviewsList] = useState<CustomerReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active section tab: 'to-review' | 'my-reviews'
  const [activeTab, setActiveTab] = useState<'to-review' | 'my-reviews'>('to-review');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [targetProduct, setTargetProduct] = useState<{
    id: string;
    name: string;
    image?: string | null;
    existingReview?: {
      id?: string;
      rating: number;
      title?: string | null;
      body?: string | null;
    } | null;
  } | null>(null);

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirmReview, setDeleteConfirmReview] = useState<CustomerReviewItem | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [toReview, myReviews] = await Promise.all([
        fetchReviewableItems(),
        fetchCustomerReviews(),
      ]);
      setToReviewList(toReview);
      setMyReviewsList(myReviews);
    } catch (err) {
      console.warn('[CustomerReviews] Error loading reviews:', err);
      setError('Unable to load your review center. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Support direct review opening via URL query (e.g. ?write=productId)
  useEffect(() => {
    const writeProductId = searchParams.get('write');
    if (!writeProductId || isLoading) return;

    const matchedItem = toReviewList.find((i) => i.r_product_id === writeProductId);
    if (matchedItem) {
      setTargetProduct({
        id: matchedItem.r_product_id,
        name: matchedItem.r_product_name,
        image: matchedItem.r_image,
        existingReview: null,
      });
      setModalOpen(true);
      // Clean query parameter
      searchParams.delete('write');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, toReviewList, isLoading, setSearchParams]);

  const handleOpenWrite = (item: ReviewableItem) => {
    setTargetProduct({
      id: item.r_product_id,
      name: item.r_product_name,
      image: item.r_image,
      existingReview: null,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (rev: CustomerReviewItem) => {
    setTargetProduct({
      id: rev.product_id,
      name: rev.products?.name || 'Delivered Product',
      image: rev.products?.images?.[0] || null,
      existingReview: {
        id: rev.id,
        rating: rev.rating,
        title: rev.title,
        body: rev.body,
      },
    });
    setModalOpen(true);
  };

  const handleDeleteReview = async (review: CustomerReviewItem) => {
    setDeletingId(review.id);
    const res = await deleteCustomerReview(review.id);
    setDeletingId(null);
    setDeleteConfirmReview(null);

    if (res.success) {
      showToast('Review deleted', 'success');
      window.dispatchEvent(
        new CustomEvent('nestora_review_updated', { detail: { productId: review.product_id } })
      );
      await Promise.all([loadData(), refreshPendingReviewsCount()]);
    } else {
      showToast(res.error || 'Failed to delete review', 'error');
    }
  };

  const handleModalSuccess = async () => {
    await Promise.all([loadData(), refreshPendingReviewsCount()]);
    setActiveTab('my-reviews');
  };

  return (
    <>
      <SEOHead
        title="Reviews & Feedback"
        description={`Share reviews for products delivered to your family by ${brand.name}.`}
        canonicalUrl="/account/reviews"
      />

      <div className="bg-cream py-10 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          {/* Top Title Banner */}
          <div className="mb-8 rounded-4xl bg-sand p-6 text-cocoa md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-heading text-2xl font-bold text-cocoa md:text-3xl">
                    Reviews &amp; Feedback
                  </h1>
                  <span className="rounded-pill bg-peach-light px-3 py-0.5 text-xs font-bold text-cocoa">
                    Review Center
                  </span>
                </div>
                <p className="mt-1 text-xs text-cocoa/75">
                  Your honest feedback guides mother &amp; baby families across Lahore.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button to="/shop" variant="secondary" size="sm">
                  <span>Browse Essentials</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Account Shared Navigation Tabs */}
          <div className="mb-8 flex flex-wrap gap-2">
            <Link
              to="/account"
              className="flex items-center gap-2 rounded-pill bg-sand px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <User className="h-4 w-4" />
              <span>Profile</span>
            </Link>

            <Link
              to="/account/orders"
              className="flex items-center gap-2 rounded-pill bg-sand px-5 py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Package className="h-4 w-4" />
              <span>Orders</span>
              {activeOrdersCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {activeOrdersCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-xs font-bold text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <Star className="h-4 w-4" />
              <span>Reviews</span>
              {toReviewList.length > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-pill bg-peach-dark text-[11px] font-bold text-cream">
                  {toReviewList.length}
                </span>
              )}
            </button>
          </div>

          {/* Subtabs for Review Center: "To Review" and "My Reviews" */}
          <div className="mb-6 flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('to-review')}
              className={`flex items-center gap-2 rounded-pill px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
                activeTab === 'to-review'
                  ? 'bg-cocoa text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              <span>To Review</span>
              <span
                className={`rounded-pill px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === 'to-review'
                    ? 'bg-cream text-cocoa'
                    : 'bg-cream text-forest'
                }`}
              >
                {toReviewList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('my-reviews')}
              className={`flex items-center gap-2 rounded-pill px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
                activeTab === 'my-reviews'
                  ? 'bg-cocoa text-cream'
                  : 'bg-sand text-cocoa hover:bg-peach-light'
              }`}
            >
              <span>My Reviews</span>
              <span
                className={`rounded-pill px-2 py-0.5 text-[10px] font-bold ${
                  activeTab === 'my-reviews'
                    ? 'bg-cream text-cocoa'
                    : 'bg-sand text-cocoa'
                }`}
              >
                {myReviewsList.length}
              </span>
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Tab Content Loading Skeleton */}
          {isLoading ? (
            <div className="flex min-h-[250px] items-center justify-center rounded-4xl bg-sand p-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full bg-forest/20 p-2">
                  <div className="h-full w-full rounded-full bg-forest" />
                </div>
                <span className="font-heading text-xs font-bold text-cocoa">
                  Loading your review center...
                </span>
              </div>
            </div>
          ) : activeTab === 'to-review' ? (
            /* ========================================================= */
            /* 1. TO REVIEW LIST (reviewable_items())                     */
            /* ========================================================= */
            toReviewList.length === 0 ? (
              /* Empty state: "You're all caught up" */
              <div className="rounded-4xl bg-sand p-12 text-center text-cocoa">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-sage-light text-forest">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-heading text-xl font-bold text-cocoa">
                  You&apos;re all caught up
                </h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-cocoa/75">
                  You have reviewed every delivered item received so far. When new orders are delivered to your home, they will appear here.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Button to="/shop" variant="primary" size="md">
                    <span>Explore Catalog</span>
                  </Button>
                  {myReviewsList.length > 0 && (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => setActiveTab('my-reviews')}
                    >
                      <span>View My Reviews ({myReviewsList.length})</span>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {toReviewList.map((item) => {
                  const deliveredDate = item.r_delivered_at
                    ? new Date(item.r_delivered_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recently';

                  return (
                    <div
                      key={item.r_product_id}
                      className="flex flex-col gap-4 rounded-4xl bg-sand p-5 sm:flex-row sm:items-center sm:justify-between text-cocoa"
                    >
                      <div className="flex items-center gap-4">
                        {/* Image in Arch Mask */}
                        <Link
                          to={`/product/${item.r_product_slug}`}
                          className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-b-2xl rounded-t-3xl bg-sage-light p-1 transition-transform hover:scale-105"
                        >
                          <img
                            src={item.r_image || '/placeholder-baby-wash.svg'}
                            alt={item.r_product_name}
                            width={80}
                            height={80}
                            className="h-full w-full object-contain"
                          />
                        </Link>

                        <div className="space-y-1">
                          <Link
                            to={`/product/${item.r_product_slug}`}
                            className="font-heading text-base font-bold text-cocoa transition-colors hover:text-forest"
                          >
                            {item.r_product_name}
                          </Link>
                          <p className="text-xs text-cocoa/75">
                            Delivered {deliveredDate} · Order #{item.r_order_number}
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:justify-end">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenWrite(item)}
                          icon={<Star className="h-4 w-4" />}
                        >
                          <span>Write review</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* ========================================================= */
            /* 2. MY REVIEWS LIST                                        */
            /* ========================================================= */
            myReviewsList.length === 0 ? (
              /* Empty state: "Your reviews will appear here" */
              <div className="rounded-4xl bg-sand p-12 text-center text-cocoa">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-peach-light text-forest">
                  <Star className="h-8 w-8" />
                </div>
                <h2 className="font-heading text-xl font-bold text-cocoa">
                  Your reviews will appear here
                </h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-cocoa/75">
                  After you write a review for a delivered product, it will be listed here where you can edit or remove it anytime.
                </p>
                {toReviewList.length > 0 && (
                  <div className="mt-6">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setActiveTab('to-review')}
                    >
                      <span>Review Delivered Items ({toReviewList.length})</span>
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {myReviewsList.map((rev) => {
                  const formattedDate = new Date(rev.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });

                  return (
                    <article
                      key={rev.id}
                      className="rounded-4xl bg-sand p-6 text-cocoa"
                    >
                      {/* Top Header */}
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between pb-4">
                        <div className="flex items-center gap-3.5">
                          {/* Arch image */}
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-b-xl rounded-t-2xl bg-sage-light p-1">
                            <img
                              src={rev.products?.images?.[0] || '/placeholder-baby-wash.svg'}
                              alt={rev.products?.name || 'Product'}
                              width={64}
                              height={64}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div>
                            {rev.products?.slug ? (
                              <Link
                                to={`/product/${rev.products.slug}`}
                                className="font-heading text-base font-bold text-cocoa transition-colors hover:text-forest"
                              >
                                {rev.products.name}
                              </Link>
                            ) : (
                              <h3 className="font-heading text-base font-bold text-cocoa">
                                {rev.products?.name || 'Delivered Product'}
                              </h3>
                            )}
                            <div className="mt-1 flex items-center gap-2">
                              <StarRating rating={rev.rating} size="sm" />
                              <span className="text-xs text-cocoa/60">Reviewed on {formattedDate}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Note & Actions */}
                        <div className="flex items-center gap-2 sm:justify-end">
                          {!rev.is_visible && (
                            <span className="inline-flex items-center gap-1 rounded-pill bg-[#F8D7DA] px-2.5 py-1 text-[11px] font-bold text-[#721C24]">
                              <EyeOff className="h-3 w-3" />
                              <span>Hidden by the store</span>
                            </span>
                          )}

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenEdit(rev)}
                            icon={<Edit3 className="h-3.5 w-3.5" />}
                          >
                            <span>Edit</span>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirmReview(rev)}
                            icon={<Trash2 className="h-3.5 w-3.5 text-cocoa/70" />}
                          >
                            <span>Delete</span>
                          </Button>
                        </div>
                      </div>

                      {/* Title & Body */}
                      {rev.title && (
                        <h4 className="font-heading text-sm font-bold text-cocoa mb-1">
                          {rev.title}
                        </h4>
                      )}
                      {rev.body && (
                        <p className="text-xs leading-relaxed text-cocoa/80 whitespace-pre-line">
                          {rev.body}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )
          )}
        </div>
      </div>

      {/* Write/Edit Review Modal */}
      {targetProduct && (
        <WriteReviewModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setTargetProduct(null);
          }}
          productId={targetProduct.id}
          productName={targetProduct.name}
          productImage={targetProduct.image}
          existingReview={targetProduct.existingReview}
          onSuccess={handleModalSuccess}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmReview && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/40 transition-opacity"
        >
          <div className="w-full max-w-md rounded-4xl bg-cream p-6 shadow-floating text-cocoa md:p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-[#F8D7DA] text-[#721C24]">
              <Trash2 className="h-7 w-7" />
            </div>
            <h3 className="text-center font-heading text-xl font-bold text-cocoa">
              Delete This Review?
            </h3>
            <p className="mt-2 text-center text-xs leading-relaxed text-cocoa/75">
              Are you sure you want to delete your review for{' '}
              <strong className="text-cocoa font-semibold">
                {deleteConfirmReview.products?.name || 'this product'}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
              <Button
                variant="ghost"
                size="md"
                onClick={() => setDeleteConfirmReview(null)}
                disabled={Boolean(deletingId)}
              >
                <span>Cancel</span>
              </Button>
              <button
                type="button"
                onClick={() => handleDeleteReview(deleteConfirmReview)}
                disabled={Boolean(deletingId)}
                className="inline-flex items-center justify-center rounded-pill bg-[#721C24] px-5 py-2.5 text-xs font-bold text-cream transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              >
                <span>{deletingId ? 'Deleting...' : 'Delete Review'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
