import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { fetchCustomerOrderDetail } from '@/lib/customerOrders';
import type { OrderWithItems } from '@/types/database';

export function useCustomerOrderDetail(orderNumber: number) {
  const { user } = useCustomerAuth();
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef(true);

  const loadOrder = useCallback(
    async (showLoading = true) => {
      if (!user || isNaN(orderNumber)) {
        setOrder(null);
        setIsLoading(false);
        return;
      }

      if (showLoading) setIsLoading(true);
      setError(null);

      try {
        const data = await fetchCustomerOrderDetail(orderNumber);
        if (isMountedRef.current) {
          setOrder(data);
          if (!data) {
            setError(`Order #${orderNumber} could not be found.`);
          }
        }
      } catch (err) {
        if (isMountedRef.current) {
          console.error('[useCustomerOrderDetail] Fetch error:', err);
          setError(err instanceof Error ? err.message : 'Failed to load order details.');
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    },
    [user, orderNumber]
  );

  useEffect(() => {
    isMountedRef.current = true;
    loadOrder(true);

    return () => {
      isMountedRef.current = false;
    };
  }, [loadOrder]);

  // 1. Refetch on window focus
  useEffect(() => {
    const handleFocus = () => {
      loadOrder(false);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadOrder]);

  // 2. Realtime subscription for this specific order
  useEffect(() => {
    if (!order?.id || !user?.id) return;

    const channel = supabase
      .channel(`customer-order-detail-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        () => {
          loadOrder(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order?.id, user?.id, loadOrder]);

  // 3. Fallback polling: poll every 30 seconds while the order is active
  useEffect(() => {
    if (!order) return;
    const isActive = ['new', 'confirmed', 'out_for_delivery'].includes(order.status);
    if (!isActive) return;

    const intervalId = setInterval(() => {
      loadOrder(false);
    }, 30000);

    return () => clearInterval(intervalId);
  }, [order, loadOrder]);

  return {
    order,
    isLoading,
    error,
    refetch: () => loadOrder(true),
  };
}
