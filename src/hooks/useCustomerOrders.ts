import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import {
  fetchCustomerOrders,
  fetchActiveCustomerOrder,
} from '@/lib/customerOrders';
import type { OrderWithItems } from '@/types/database';

export function useCustomerOrders(initialPage = 1, pageSize = 10) {
  const { user } = useCustomerAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [activeOrder, setActiveOrder] = useState<OrderWithItems | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef(true);

  const loadData = useCallback(
    async (pageToLoad: number, showLoading = true) => {
      if (!user) {
        setOrders([]);
        setActiveOrder(null);
        setIsLoading(false);
        return;
      }

      if (showLoading) setIsLoading(true);
      setError(null);

      try {
        const [ordersRes, activeRes] = await Promise.all([
          fetchCustomerOrders(pageToLoad, pageSize),
          fetchActiveCustomerOrder(),
        ]);

        if (isMountedRef.current) {
          setOrders(ordersRes.orders);
          setTotalCount(ordersRes.totalCount);
          setTotalPages(ordersRes.totalPages);
          setCurrentPage(ordersRes.currentPage);
          setActiveOrder(activeRes);
        }
      } catch (err) {
        if (isMountedRef.current) {
          console.error('[useCustomerOrders] Fetch error:', err);
          setError(err instanceof Error ? err.message : 'Failed to load orders.');
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    },
    [user, pageSize]
  );

  useEffect(() => {
    isMountedRef.current = true;
    loadData(currentPage);

    return () => {
      isMountedRef.current = false;
    };
  }, [loadData, currentPage]);

  // 1. Refetch on window focus and local order events
  useEffect(() => {
    const handleRefresh = () => {
      loadData(currentPage, false);
    };

    window.addEventListener('focus', handleRefresh);
    window.addEventListener('nestora_order_placed', handleRefresh);
    window.addEventListener('nestora_order_claimed', handleRefresh);

    return () => {
      window.removeEventListener('focus', handleRefresh);
      window.removeEventListener('nestora_order_placed', handleRefresh);
      window.removeEventListener('nestora_order_claimed', handleRefresh);
    };
  }, [loadData, currentPage]);

  // 2. Subscribe to Supabase Realtime postgres_changes on public.orders for this customer
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`customer-orders-realtime-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          loadData(currentPage, false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, loadData, currentPage]);

  // 3. Fallback polling: poll every 30 seconds while an active order exists
  useEffect(() => {
    const hasActiveOrder =
      activeOrder !== null ||
      orders.some((o) => ['new', 'confirmed', 'out_for_delivery'].includes(o.status));

    if (!hasActiveOrder) return;

    const intervalId = setInterval(() => {
      loadData(currentPage, false);
    }, 30000);

    return () => clearInterval(intervalId);
  }, [activeOrder, orders, loadData, currentPage]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const refetch = () => loadData(currentPage, true);

  return {
    orders,
    activeOrder,
    totalCount,
    totalPages,
    currentPage,
    isLoading,
    error,
    goToPage,
    refetch,
  };
}
