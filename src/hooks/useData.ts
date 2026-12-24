import { useState, useEffect, useCallback } from 'react';
import {
  getCategories,
  getProducts,
  getProductBySlug,
  getSettings,
  getHomepageBestsellers,
  getCategoryTileFallbackData,
  getProductsCacheKey,
  peekCache,
} from '@/lib/api';
import type { CategoryRow, ProductWithCategory, SettingsRow } from '@/types/database';

export function useCategories() {
  const initial = peekCache<CategoryRow[]>('categories');
  const [categories, setCategories] = useState<CategoryRow[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === undefined);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    const cached = peekCache<CategoryRow[]>('categories');
    if (cached) {
      setCategories(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { categories, loading, error, refetch: fetch };
}

export function useProducts(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
  enabled?: boolean;
}) {
  const categorySlug = options?.categorySlug;
  const featuredOnly = options?.featuredOnly;
  const limit = options?.limit;
  const enabled = options?.enabled !== false;

  const cacheKey = getProductsCacheKey({ categorySlug, featuredOnly, limit });
  const initial = enabled ? peekCache<ProductWithCategory[]>(cacheKey) : undefined;

  const [products, setProducts] = useState<ProductWithCategory[]>(initial ?? []);
  const [loading, setLoading] = useState(enabled && initial === undefined);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const cached = peekCache<ProductWithCategory[]>(cacheKey);
    if (cached) {
      setProducts(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts({ categorySlug, featuredOnly, limit });
      setProducts(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [categorySlug, featuredOnly, limit, enabled, cacheKey]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { products, loading, error, refetch: fetch };
}

export function useProduct(slug: string | undefined) {
  const [product, setProduct] = useState<ProductWithCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!slug) {
      setProduct(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getProductBySlug(slug);
      setProduct(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load product');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { product, loading, error, refetch: fetch };
}

export function useSettings() {
  const initial = peekCache<SettingsRow | null>('settings');
  const [settings, setSettings] = useState<SettingsRow | null>(initial ?? null);
  const [loading, setLoading] = useState(initial === undefined);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    const cached = peekCache<SettingsRow | null>('settings');
    if (cached !== undefined) {
      setSettings(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getSettings();
      setSettings(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { settings, loading, error, refetch: fetch };
}

export function useHomepageBestsellers(limit = 8) {
  const cacheKey = `bestsellers:${limit}`;
  const initial = peekCache<{ isBestsellers: boolean; products: ProductWithCategory[] }>(cacheKey);

  const [data, setData] = useState<{ isBestsellers: boolean; products: ProductWithCategory[] }>(
    initial ?? {
      isBestsellers: false,
      products: [],
    }
  );
  const [loading, setLoading] = useState(initial === undefined);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    const cached = peekCache<{ isBestsellers: boolean; products: ProductWithCategory[] }>(cacheKey);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getHomepageBestsellers(limit);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load bestsellers');
    } finally {
      setLoading(false);
    }
  }, [limit, cacheKey]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { ...data, loading, error, refetch: fetch };
}

/**
 * Fetches fallback product images and active product counts for a list of category tiles
 * using ONE query per page (Addendum 5 Section 5).
 */
export function useCategoryTileImages(
  tileCategories: CategoryRow[],
  allCategories: CategoryRow[] = []
) {
  const [imageByCategoryId, setImageByCategoryId] = useState<Record<string, string>>({});
  const [countByCategoryId, setCountByCategoryId] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  const idsKey = tileCategories.map((c) => c.id).join(',');

  useEffect(() => {
    if (!idsKey) {
      setImageByCategoryId({});
      setCountByCategoryId({});
      return;
    }

    let cancelled = false;
    setLoading(true);

    getCategoryTileFallbackData(tileCategories, allCategories)
      .then((res) => {
        if (!cancelled) {
          setImageByCategoryId(res.imageByCategoryId);
          setCountByCategoryId(res.countByCategoryId);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, allCategories.length]);

  const resolveImage = useCallback(
    (category: CategoryRow): string | null => {
      if (category.image_url && category.image_url.trim().length > 0) {
        return category.image_url;
      }
      return imageByCategoryId[category.id] || null;
    },
    [imageByCategoryId]
  );

  return { imageByCategoryId, countByCategoryId, resolveImage, loading };
}
