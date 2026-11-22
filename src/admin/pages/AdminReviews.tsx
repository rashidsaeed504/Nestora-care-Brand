import React, { useEffect, useState, useMemo } from 'react';
import {
  Star,
  Search,
  RotateCcw,
  Eye,
  EyeOff,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  getAdminReviews,
  getAdminProducts,
  setReviewVisibility,
  deleteAdminReview,
  type AdminReviewWithProduct,
} from '@/admin/lib/adminApi';
import type { ProductWithCategory } from '@/types/database';
import { StarRating } from '@/components/reviews/StarRating';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReviewWithProduct[]>([]);
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');

  // Delete modal state
  const [reviewToDelete, setReviewToDelete] = useState<AdminReviewWithProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [revs, prods] = await Promise.all([
        getAdminReviews(),
        getAdminProducts().catch(() => []),
      ]);
      setReviews(revs);
      setProducts(prods);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleVisibility = async (review: AdminReviewWithProduct) => {
    setIsUpdatingVisibility(review.id);
    setError(null);
    try {
      const newVisibility = !review.is_visible;
      await setReviewVisibility(review.id, newVisibility);
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, is_visible: newVisibility } : r))
      );
      setSuccessMsg(
        newVisibility
          ? `Review by ${review.reviewer_name} is now visible on storefront`
          : `Review by ${review.reviewer_name} is now hidden from storefront`
      );
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update review visibility');
    } finally {
      setIsUpdatingVisibility(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteAdminReview(reviewToDelete.id);
      setReviews((prev) => prev.filter((r) => r.id !== reviewToDelete.id));
      setSuccessMsg(`Review by ${reviewToDelete.reviewer_name} was deleted`);
      setTimeout(() => setSuccessMsg(null), 3500);
      setReviewToDelete(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
    } finally {
      setIsDeleting(false);
    }
  };

  // Client-side filtered list
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      // Product Filter
      if (selectedProductId !== 'all' && r.product_id !== selectedProductId) {
        return false;
      }
      // Rating Filter
      if (ratingFilter !== 'all' && r.rating !== ratingFilter) {
        return false;
      }
      // Visibility Filter
      if (visibilityFilter === 'visible' && !r.is_visible) {
        return false;
      }
      if (visibilityFilter === 'hidden' && r.is_visible) {
        return false;
      }
      // Search
      if (search.trim()) {
        const term = search.toLowerCase().trim();
        const matchesName = r.reviewer_name.toLowerCase().includes(term);
        const matchesTitle = r.title ? r.title.toLowerCase().includes(term) : false;
        const matchesBody = r.body ? r.body.toLowerCase().includes(term) : false;
        const matchesProduct = r.product?.name ? r.product.name.toLowerCase().includes(term) : false;
        if (!matchesName && !matchesTitle && !matchesBody && !matchesProduct) {
          return false;
        }
      }
      return true;
    });
  }, [reviews, selectedProductId, ratingFilter, visibilityFilter, search]);

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Storefront Moderation
          </span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">
            Reviews ({reviews.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="inline-flex items-center gap-2 rounded-pill bg-sand px-4 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-sage-light p-4 text-xs font-semibold text-forest">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter Bar: Solid color blocks, no borders */}
      <div className="space-y-4 rounded-4xl bg-sand p-6 text-cocoa">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, review title, text, or product..."
            className="w-full rounded-2xl bg-cream py-3 pl-11 pr-4 text-sm font-medium text-cocoa placeholder:text-cocoa/40 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-cocoa/40 hover:text-cocoa"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Product Filter */}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Product
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full rounded-2xl bg-cream px-4 py-2.5 text-xs font-bold text-cocoa focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <option value="all">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Rating
            </label>
            <select
              value={ratingFilter}
              onChange={(e) =>
                setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="w-full rounded-2xl bg-cream px-4 py-2.5 text-xs font-bold text-cocoa focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <option value="all">All Star Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          {/* Visibility Filter */}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-cocoa/70">
              Store Visibility
            </label>
            <select
              value={visibilityFilter}
              onChange={(e) =>
                setVisibilityFilter(e.target.value as 'all' | 'visible' | 'hidden')
              }
              className="w-full rounded-2xl bg-cream px-4 py-2.5 text-xs font-bold text-cocoa focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <option value="all">All (Visible &amp; Hidden)</option>
              <option value="visible">Visible on Storefront</option>
              <option value="hidden">Hidden from Storefront</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews Feed */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-4xl bg-sand/60" />
          <div className="h-32 animate-pulse rounded-4xl bg-sand/60" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-4xl bg-sand p-12 text-center text-cocoa">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-cocoa/60">
            <Star className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-heading text-base font-bold text-cocoa">No Reviews Found</h3>
          <p className="mt-1 text-xs text-cocoa/70">
            No customer reviews match your active filter criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className={`rounded-4xl p-6 transition-all ${
                rev.is_visible ? 'bg-sand' : 'bg-sand/60 opacity-90'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                {/* Left: Product & Customer info */}
                <div className="flex items-start gap-4">
                  {/* Product Thumbnail in Arch Mask */}
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-b-xl rounded-t-2xl bg-sage-light p-1">
                    <img
                      src={rev.product?.images?.[0] || '/placeholder-baby-wash.svg'}
                      alt={rev.product?.name || 'Product'}
                      width={56}
                      height={56}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold text-cocoa">
                        {rev.product?.name || 'Product Item'}
                      </span>
                      {rev.product?.slug && (
                        <a
                          href={`/product/${rev.product.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-cocoa/50 hover:text-forest"
                          title="View on storefront"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-cocoa/85">
                        By {rev.reviewer_name}
                      </span>
                      <span className="rounded-pill bg-sage-light px-2 py-0.5 text-[10px] font-bold text-forest">
                        Verified Purchase
                      </span>
                      <span className="text-cocoa/60">
                        {new Date(rev.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <StarRating rating={rev.rating} size="sm" />
                      <span className="text-xs font-bold text-forest">
                        {rev.rating} / 5
                      </span>
                    </div>

                    {rev.title && (
                      <h4 className="mt-2.5 font-heading text-sm font-bold text-cocoa">
                        {rev.title}
                      </h4>
                    )}

                    {rev.body && (
                      <p className="mt-1 text-xs leading-relaxed text-cocoa/80 whitespace-pre-line">
                        {rev.body}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Visibility Pill & Moderation Controls */}
                <div className="flex flex-wrap items-center sm:flex-col sm:items-end gap-2.5 shrink-0 pt-2 sm:pt-0">
                  {rev.is_visible ? (
                    <Pill variant="forest" size="xs">
                      Visible on Store
                    </Pill>
                  ) : (
                    <Pill variant="peach" size="xs">
                      Hidden from Store
                    </Pill>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    {/* Toggle Visibility */}
                    <button
                      type="button"
                      disabled={isUpdatingVisibility === rev.id}
                      onClick={() => handleToggleVisibility(rev)}
                      className="inline-flex items-center gap-1.5 rounded-pill bg-cream px-3 py-1.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light disabled:opacity-50"
                      title={rev.is_visible ? 'Hide from storefront' : 'Make visible on storefront'}
                    >
                      {rev.is_visible ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-cocoa/70" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-forest" />
                          <span>Show</span>
                        </>
                      )}
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => setReviewToDelete(rev)}
                      className="inline-flex items-center gap-1.5 rounded-pill bg-cream px-3 py-1.5 text-xs font-bold text-[#B33A3A] transition-colors hover:bg-[#F8D7DA]"
                      title="Delete review permanently"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {reviewToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/40"
        >
          <div className="w-full max-w-md rounded-4xl bg-cream p-6 shadow-floating text-cocoa md:p-8">
            <h3 className="font-heading text-xl font-bold text-cocoa">
              Delete Customer Review?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-cocoa/80">
              Are you sure you want to permanently delete the review by{' '}
              <strong className="text-cocoa">{reviewToDelete.reviewer_name}</strong> for{' '}
              <strong className="text-cocoa">{reviewToDelete.product?.name || 'this product'}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setReviewToDelete(null)}
                disabled={isDeleting}
              >
                <span>Cancel</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                <span>{isDeleting ? 'Deleting...' : 'Delete Review'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
