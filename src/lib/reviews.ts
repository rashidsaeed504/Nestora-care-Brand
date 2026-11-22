import { supabase } from '@/lib/supabase';
import type {
  PublicReview,
  ProductReviewStatsRow,
  PendingReviewItem,
  ReviewableItem,
  CustomerReviewItem,
} from '@/types/database';

/**
 * Maps raw database error messages from review RPCs to clear, friendly customer-facing text.
 */
export function mapReviewError(error: unknown): string {
  if (!error) return 'Unable to submit review. Please try again.';

  const raw =
    typeof error === 'string'
      ? error
      : (error as { message?: string }).message || String(error);

  const lower = raw.toLowerCase();

  if (lower.includes('not_authenticated') || lower.includes('permission denied')) {
    return 'Please sign in to review products you have received.';
  }

  if (lower.includes('not_purchased')) {
    return 'Only customers who received this product can review it.';
  }

  if (lower.includes('invalid_rating')) {
    return 'Please select a rating between 1 and 5 stars.';
  }

  return raw;
}

/**
 * Fetch review summary stats for a batch of product IDs in a single query.
 */
export async function fetchProductReviewStats(
  productIds: string[]
): Promise<Record<string, { rating_avg: number; rating_count: number }>> {
  if (!productIds || productIds.length === 0) {
    return {};
  }

  try {
    const { data, error } = await supabase
      .from('product_review_stats')
      .select('product_id, rating_avg, rating_count')
      .in('product_id', productIds);

    if (error) {
      console.warn('[Nestora Reviews] Error fetching review stats:', error.message);
      return {};
    }

    const map: Record<string, { rating_avg: number; rating_count: number }> = {};
    (data as ProductReviewStatsRow[] | null)?.forEach((row) => {
      map[row.product_id] = {
        rating_avg: Number(row.rating_avg) || 0,
        rating_count: Number(row.rating_count) || 0,
      };
    });

    return map;
  } catch (err) {
    console.warn('[Nestora Reviews] Exception fetching review stats:', err);
    return {};
  }
}

export interface FetchReviewsResult {
  reviews: PublicReview[];
  totalCount: number;
}

/**
 * Fetch visible reviews for a product, newest first.
 * Strictly selects explicit columns: (id, product_id, rating, title, body, reviewer_name, created_at).
 * Never selects *.
 */
export async function fetchProductReviews(
  productId: string,
  page = 1,
  pageSize = 10
): Promise<FetchReviewsResult> {
  try {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from('reviews')
      .select('id, product_id, rating, title, body, reviewer_name, created_at', { count: 'exact' })
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.warn('[Nestora Reviews] Error fetching reviews:', error.message);
      return { reviews: [], totalCount: 0 };
    }

    return {
      reviews: (data as PublicReview[]) || [],
      totalCount: count ?? 0,
    };
  } catch (err) {
    console.warn('[Nestora Reviews] Exception fetching reviews:', err);
    return { reviews: [], totalCount: 0 };
  }
}

/**
 * Fetch the authenticated customer's own review for a specific product, if any.
 */
export async function fetchCustomerReviewForProduct(
  productId: string
): Promise<PublicReview | null> {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, product_id, rating, title, body, reviewer_name, created_at')
      .eq('product_id', productId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as unknown as PublicReview;
  } catch {
    return null;
  }
}

/**
 * Check whether the signed-in customer has received this product in a delivered order.
 */
export async function checkHasPurchased(productId: string): Promise<boolean> {
  try {
    type HasPurchasedFn = (
      name: string,
      params: { p_product_id: string }
    ) => Promise<{ data: boolean | null; error: Error | null }>;

    const { data, error } = await (supabase.rpc as unknown as HasPurchasedFn)('has_purchased', {
      p_product_id: productId,
    });

    if (error) {
      return false;
    }

    return !!data;
  } catch {
    return false;
  }
}

export interface SubmitReviewInput {
  productId: string;
  rating: number;
  title?: string | null;
  body?: string | null;
}

export interface SubmitReviewResult {
  success: boolean;
  reviewId?: string;
  error?: string;
}

/**
 * Submits a new review or updates an existing one via the `submit_review` RPC.
 */
export async function submitProductReview(
  input: SubmitReviewInput
): Promise<SubmitReviewResult> {
  try {
    type SubmitReviewFn = (
      name: string,
      params: {
        p_product_id: string;
        p_rating: number;
        p_title: string | null;
        p_body: string | null;
      }
    ) => Promise<{ data: string | null; error: Error | null }>;

    const { data, error } = await (supabase.rpc as unknown as SubmitReviewFn)('submit_review', {
      p_product_id: input.productId,
      p_rating: input.rating,
      p_title: input.title?.trim() || null,
      p_body: input.body?.trim() || null,
    });

    if (error) {
      return {
        success: false,
        error: mapReviewError(error),
      };
    }

    return {
      success: true,
      reviewId: data || undefined,
    };
  } catch (err) {
    return {
      success: false,
      error: mapReviewError(err),
    };
  }
}

/**
 * Fetch pending review items for delivered orders in the last 30 days that have not yet been dismissed.
 */
export async function fetchPendingReviewItems(): Promise<PendingReviewItem[]> {
  try {
    type PendingItemsFn = (
      name: string
    ) => Promise<{ data: PendingReviewItem[] | null; error: Error | null }>;

    const { data, error } = await (supabase.rpc as unknown as PendingItemsFn)(
      'pending_review_items'
    );

    if (error) {
      return [];
    }

    return data || [];
  } catch {
    return [];
  }
}

/**
 * Dismiss the post-delivery review prompt for a specific order.
 */
export async function dismissReviewPrompt(orderId: string): Promise<boolean> {
  try {
    type MarkSeenFn = (
      name: string,
      params: { p_order_id: string }
    ) => Promise<{ data: null; error: Error | null }>;

    const { error } = await (supabase.rpc as unknown as MarkSeenFn)('mark_review_prompt_seen', {
      p_order_id: orderId,
    });

    return !error;
  } catch {
    return false;
  }
}

/**
 * Fetch all delivered items that the customer has not reviewed yet (ignoring 30-day popup window and prompt dismissal).
 */
export async function fetchReviewableItems(): Promise<ReviewableItem[]> {
  try {
    type ReviewableItemsFn = (
      name: string
    ) => Promise<{ data: ReviewableItem[] | null; error: Error | null }>;

    const { data, error } = await (supabase.rpc as unknown as ReviewableItemsFn)(
      'reviewable_items'
    );

    if (error) {
      console.warn('[Nestora Reviews] Error fetching reviewable items:', error.message);
      return [];
    }

    return data || [];
  } catch (err) {
    console.warn('[Nestora Reviews] Exception fetching reviewable items:', err);
    return [];
  }
}

/**
 * Fetch the authenticated customer's own reviews, newest first.
 * Embeds product name, slug, and images.
 */
export async function fetchCustomerReviews(): Promise<CustomerReviewItem[]> {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, product_id, rating, title, body, created_at, is_visible, products(name, slug, images)')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Nestora Reviews] Error fetching customer reviews:', error.message);
      return [];
    }

    return (data as unknown as CustomerReviewItem[]) || [];
  } catch (err) {
    console.warn('[Nestora Reviews] Exception fetching customer reviews:', err);
    return [];
  }
}

/**
 * Delete a review owned by the authenticated customer.
 */
export async function deleteCustomerReview(
  reviewId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);

    if (error) {
      return {
        success: false,
        error: mapReviewError(error),
      };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: mapReviewError(err),
    };
  }
}

/**
 * Fetch customer reviews for a list of product IDs (e.g. for order items).
 */
export async function fetchCustomerReviewsForProducts(
  productIds: string[]
): Promise<Record<string, CustomerReviewItem>> {
  if (!productIds || productIds.length === 0) {
    return {};
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, product_id, rating, title, body, created_at, is_visible')
      .in('product_id', productIds);

    if (error || !data) {
      return {};
    }

    const map: Record<string, CustomerReviewItem> = {};
    (data as unknown as CustomerReviewItem[]).forEach((item) => {
      map[item.product_id] = item;
    });
    return map;
  } catch {
    return {};
  }
}
