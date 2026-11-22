import { useState, useEffect, useCallback, useRef } from 'react';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { supabase } from '@/lib/supabase';
import {
  fetchPendingReviewItems,
  dismissReviewPrompt,
  submitProductReview,
} from '@/lib/reviews';
import type { PendingReviewItem } from '@/types/database';

export interface PendingOrderGroup {
  orderId: string;
  orderNumber: number;
  deliveredAt: string;
  items: PendingReviewItem[];
}

export function useDeliveryReviewPrompt() {
  const { user } = useCustomerAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<PendingOrderGroup | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const checkingRef = useRef(false);

  const checkPendingReviews = useCallback(async () => {
    if (!user || checkingRef.current) return;
    checkingRef.current = true;

    try {
      const items = await fetchPendingReviewItems();
      if (!items || items.length === 0) {
        setIsOpen(false);
        setActiveGroup(null);
        return;
      }

      // Group items by r_order_id
      const groupsMap = new Map<string, PendingOrderGroup>();
      for (const item of items) {
        if (!groupsMap.has(item.r_order_id)) {
          groupsMap.set(item.r_order_id, {
            orderId: item.r_order_id,
            orderNumber: item.r_order_number,
            deliveredAt: item.r_delivered_at,
            items: [],
          });
        }
        groupsMap.get(item.r_order_id)!.items.push(item);
      }

      // Pick the most recent order by delivered_at
      const sortedGroups = Array.from(groupsMap.values()).sort(
        (a, b) => new Date(b.deliveredAt).getTime() - new Date(a.deliveredAt).getTime()
      );

      if (sortedGroups.length > 0) {
        setActiveGroup(sortedGroups[0]);
        setSubmitted(false);
        setIsOpen(true);
      }
    } finally {
      checkingRef.current = false;
    }
  }, [user]);

  // 1. Check on app load / after sign-in
  useEffect(() => {
    if (user) {
      checkPendingReviews();
    } else {
      setIsOpen(false);
      setActiveGroup(null);
    }
  }, [user, checkPendingReviews]);

  // 2. Check on window focus
  useEffect(() => {
    if (!user) return;

    const onFocus = () => {
      checkPendingReviews();
    };

    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
    };
  }, [user, checkPendingReviews]);

  // 3. Realtime subscription: trigger when an order status changes to 'delivered'
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`delivery_review_prompt_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newRow = payload.new as { status?: string };
          if (newRow && newRow.status === 'delivered') {
            checkPendingReviews();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, checkPendingReviews]);

  // Dismiss popup and mark order review prompt as seen
  const dismiss = useCallback(async () => {
    if (!activeGroup) {
      setIsOpen(false);
      return;
    }
    const orderId = activeGroup.orderId;
    setIsOpen(false);
    setActiveGroup(null);
    await dismissReviewPrompt(orderId);
  }, [activeGroup]);

  // Submit reviews for rated products, mark prompt seen, and close
  const submitRatings = useCallback(
    async (ratings: Record<string, { rating: number; body?: string }>) => {
      if (!activeGroup) return;
      setSubmitting(true);

      try {
        const orderId = activeGroup.orderId;
        const entries = Object.entries(ratings).filter(([, v]) => v.rating >= 1 && v.rating <= 5);

        // Submit each rated product
        for (const [productId, val] of entries) {
          await submitProductReview({
            productId,
            rating: val.rating,
            body: val.body || null,
          });
        }

        // Mark prompt seen in the database so it never appears again
        await dismissReviewPrompt(orderId);

        setSubmitted(true);
        setTimeout(() => {
          setIsOpen(false);
          setActiveGroup(null);
          setSubmitted(false);
        }, 1800);
      } finally {
        setSubmitting(false);
      }
    },
    [activeGroup]
  );

  return {
    isOpen,
    activeGroup,
    submitting,
    submitted,
    dismiss,
    submitRatings,
    checkPendingReviews,
  };
}
