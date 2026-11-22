import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchProductReviewStats } from '@/lib/reviews';

export interface ProductReviewStat {
  rating_avg: number;
  rating_count: number;
}

export function useReviewStats(productIds: string[]) {
  const [statsMap, setStatsMap] = useState<Record<string, ProductReviewStat>>({});
  const [loading, setLoading] = useState(false);

  // Normalize IDs to prevent unnecessary refetches
  const idsKey = useMemo(() => {
    return Array.from(new Set(productIds.filter(Boolean))).sort().join(',');
  }, [productIds]);

  const loadStats = useCallback(async () => {
    if (!idsKey) {
      setStatsMap({});
      return;
    }
    const ids = idsKey.split(',');
    setLoading(true);
    try {
      const data = await fetchProductReviewStats(ids);
      setStatsMap(data);
    } finally {
      setLoading(false);
    }
  }, [idsKey]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    statsMap,
    loading,
    refetch: loadStats,
  };
}
