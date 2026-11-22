import { useState, useEffect, useCallback } from 'react';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import {
  fetchProductReviews,
  fetchProductReviewStats,
  fetchCustomerReviewForProduct,
  checkHasPurchased,
  submitProductReview,
  type SubmitReviewResult,
} from '@/lib/reviews';
import type { PublicReview } from '@/types/database';

export function useProductReviews(productId: string) {
  const { user } = useCustomerAuth();

  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState<{ rating_avg: number; rating_count: number } | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [customerReview, setCustomerReview] = useState<PublicReview | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setActionError(null);

    try {
      const [revResult, statsMap] = await Promise.all([
        fetchProductReviews(productId, page, 10),
        fetchProductReviewStats([productId]),
      ]);

      setReviews(revResult.reviews);
      setTotalCount(revResult.totalCount);
      setStats(statsMap[productId] || { rating_avg: 0, rating_count: 0 });

      if (user) {
        const [purchased, ownRev] = await Promise.all([
          checkHasPurchased(productId),
          fetchCustomerReviewForProduct(productId),
        ]);
        setHasPurchased(purchased);
        setCustomerReview(ownRev);
      } else {
        setHasPurchased(false);
        setCustomerReview(null);
      }
    } finally {
      setLoading(false);
    }
  }, [productId, page, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submit = async (
    rating: number,
    title?: string | null,
    body?: string | null
  ): Promise<SubmitReviewResult> => {
    setSubmitting(true);
    setActionError(null);

    try {
      const result = await submitProductReview({
        productId,
        rating,
        title,
        body,
      });

      if (result.success) {
        await loadData();
      } else {
        setActionError(result.error || 'Failed to submit review');
      }

      return result;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    reviews,
    totalCount,
    stats,
    hasPurchased,
    customerReview,
    page,
    setPage,
    loading,
    submitting,
    actionError,
    submit,
    refetch: loadData,
  };
}
