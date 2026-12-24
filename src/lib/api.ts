import { supabase } from '@/lib/supabase';
import type { CategoryRow, ProductWithCategory, SettingsRow } from '@/types/database';
import { sampleCategories, sampleProducts } from '@/data/sampleData';

// -------------------------------------------------------------------------
// In-memory TTL Cache + sessionStorage SWR + In-Flight Request Deduplication
// + Hard 3.5s Timeout Guard (bypasses PostgREST's 18-second retry loop on slow/offline networks)
// -------------------------------------------------------------------------
const CACHE_TTL_MS = 60_000; // 60 seconds
const QUERY_TIMEOUT_MS = 3500;
const SESSION_PREFIX = 'nestora_cache_v1:';
const dataCache = new Map<string, { value: unknown; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<unknown>>();

function readSessionCache<T>(key: string): T | undefined {
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { value: T; expiresAt: number };
    if (parsed && Date.now() < parsed.expiresAt) {
      return parsed.value;
    }
  } catch {
    // Ignore storage errors (private browsing / SSR)
  }
  return undefined;
}

function writeSessionCache(key: string, value: unknown, expiresAt: number) {
  try {
    sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify({ value, expiresAt }));
  } catch {
    // Ignore quota errors
  }
}

export function peekCache<T>(key: string): T | undefined {
  const entry = dataCache.get(key);
  if (entry && Date.now() < entry.expiresAt) {
    return entry.value as T;
  }
  const fromSession = readSessionCache<T>(key);
  if (fromSession !== undefined) {
    dataCache.set(key, { value: fromSession, expiresAt: Date.now() + CACHE_TTL_MS });
    return fromSession;
  }
  return undefined;
}

/**
 * Clears in-memory and sessionStorage storefront caches so admin edits
 * (categories, everyday needs, products, settings) appear immediately.
 */
export function invalidateStorefrontCache(): void {
  dataCache.clear();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(SESSION_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

async function withTimeout<T>(promiseLike: PromiseLike<T>, ms = QUERY_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('query_timeout')), ms);
    Promise.resolve(promiseLike).then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function cachedRequest<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = CACHE_TTL_MS
): Promise<T> {
  const cached = peekCache<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  const inflight = inflightRequests.get(key) as Promise<T> | undefined;
  if (inflight) {
    return inflight;
  }

  const promise = fetcher()
    .then((result) => {
      const expiresAt = Date.now() + ttlMs;
      dataCache.set(key, { value: result, expiresAt });
      writeSessionCache(key, result, expiresAt);
      return result;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, promise);
  return promise;
}

export function getProductsCacheKey(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): string {
  return `products:${options?.categorySlug || 'all'}:${options?.featuredOnly ? '1' : '0'}:${options?.limit || 'all'}`;
}

/**
 * Fetch active categories ordered by sort_order.
 * Deduplicated & cached so Header, Home, Footer, and Category pages share 1 request.
 */
export async function getCategories(): Promise<CategoryRow[]> {
  return cachedRequest('categories', async () => {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
      );

      if (error) {
        console.warn('[Nestora API] Error fetching categories, using fallback:', error.message);
        return convertSampleCategories();
      }

      if (data && data.length > 0) {
        return data;
      }

      return convertSampleCategories();
    } catch (err) {
      console.warn('[Nestora API] Exception fetching categories, using fallback:', err);
      return convertSampleCategories();
    }
  });
}

/**
 * Fetch active products, optionally filtering by category slug or featured status.
 * Uses cached categories to resolve parent+child IDs without 2 extra sequential DB round-trips.
 */
export async function getProducts(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<ProductWithCategory[]> {
  const key = getProductsCacheKey(options);
  return cachedRequest(key, async () => {
    try {
      let query = supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (options?.featuredOnly) {
        query = query.eq('is_featured', true);
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      if (options?.categorySlug) {
        // Resolve category & children from cached categories (avoids 2 sequential queries!)
        const allCategories = await getCategories();
        const targetCat = allCategories.find((c) => c.slug === options.categorySlug);
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (targetCat && uuidRegex.test(targetCat.id)) {
          const children = allCategories.filter((c) => c.parent_id === targetCat.id);
          const targetCategoryIds = [targetCat.id, ...children.map((c) => c.id)];
          query = query.in('category_id', targetCategoryIds);
        } else if (targetCat && !uuidRegex.test(targetCat.id)) {
          // Offline sample categories active -> return sample products immediately
          return filterSampleProducts(options);
        } else {
          // Slug not found in active categories
          return filterSampleProducts(options);
        }
      }

      const { data, error } = await withTimeout(query);

      if (error) {
        console.warn('[Nestora API] Error fetching products, using fallback:', error.message);
        return filterSampleProducts(options);
      }

      if (data && data.length > 0) {
        return data as unknown as ProductWithCategory[];
      }

      if (options?.categorySlug) {
        return [];
      }

      return filterSampleProducts(options);
    } catch (err) {
      console.warn('[Nestora API] Exception fetching products, using fallback:', err);
      return filterSampleProducts(options);
    }
  });
}

/**
 * Fetch a single product by slug or id, including joined category info.
 */
export async function getProductBySlug(slugOrId: string): Promise<ProductWithCategory | null> {
  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
    let query = supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('is_active', true);

    if (isUuid) {
      query = query.or(`slug.eq.${slugOrId},id.eq.${slugOrId}`);
    } else {
      query = query.eq('slug', slugOrId);
    }

    const { data, error } = await withTimeout(query.maybeSingle());

    if (error) {
      console.warn('[Nestora API] Error fetching product by slug/id, using fallback:', error.message);
      return findSampleProduct(slugOrId);
    }

    if (data) {
      return data as unknown as ProductWithCategory;
    }

    return findSampleProduct(slugOrId);
  } catch (err) {
    console.warn('[Nestora API] Exception fetching product by slug/id, using fallback:', err);
    return findSampleProduct(slugOrId);
  }
}

/**
 * Fetch store settings (id = 1). Deduplicated & cached across Header, Home, FloatingWhatsApp, Footer.
 */
export async function getSettings(): Promise<SettingsRow | null> {
  return cachedRequest('settings', async () => {
    try {
      const { data, error } = await withTimeout(
        supabase.from('settings').select('*').eq('id', 1).maybeSingle()
      );

      if (error) {
        console.warn('[Nestora API] Error fetching settings:', error.message);
        return null;
      }

      return data;
    } catch (err) {
      console.warn('[Nestora API] Exception fetching settings:', err);
      return null;
    }
  });
}

export interface PlaceOrderInput {
  customerName: string;
  phone: string;
  area: string;
  address: string;
  notes?: string | null;
  items: Array<{ product_id: string; quantity: number }>;
  fallbackSubtotal?: number;
  fallbackDeliveryFee?: number;
}

export interface PlaceOrderOutput {
  orderId: string;
  orderNumber: number;
  total: number;
  claimToken?: string | null;
  isSimulated?: boolean;
}

/**
 * Places an order via the Postgres `place_order` RPC.
 * Prices and totals are computed strictly on the database server.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderOutput> {
  try {
    const { data, error } = await supabase.rpc('place_order', {
      p_customer_name: input.customerName.trim(),
      p_phone: input.phone.trim(),
      p_area: input.area.trim(),
      p_address: input.address.trim(),
      p_notes: input.notes ? input.notes.trim() : null,
      p_items: input.items,
    });

    if (error) {
      // In development mode, if products are not yet seeded into the live database
      // (e.g. error code P0001: 'product_unavailable'), provide simulated confirmation
      // so the user can test the full checkout and order flow end-to-end.
      if (
        import.meta.env.DEV &&
        (error.message.includes('product_unavailable') ||
          error.message.includes('invalid_items') ||
          error.code === 'P0001')
      ) {
        console.warn(
          '[Nestora API] Database place_order returned:',
          error.message,
          '- Generating dev order receipt.'
        );
        const subtotal = input.fallbackSubtotal || 2500;
        const fee = input.fallbackDeliveryFee || 0;
        const mockNum = 1000 + Math.floor(Math.random() * 900);
        return {
          orderId: `dev-${Date.now()}`,
          orderNumber: mockNum,
          total: subtotal + fee,
          claimToken: `devclaimtoken${Date.now()}secret`,
          isSimulated: true,
        };
      }
      throw new Error(error.message);
    }

    if (!data || data.length === 0) {
      throw new Error('Failed to create order. Please try again.');
    }

    const firstRow = data[0];
    return {
      orderId: firstRow.o_id,
      orderNumber: Number(firstRow.o_number),
      total: Number(firstRow.o_total),
      claimToken: firstRow.o_claim_token || null,
    };
  } catch (err: unknown) {
    if (import.meta.env.DEV) {
      console.warn('[Nestora API] Order submission error:', err);
      // Fallback in dev if network fails
      const subtotal = input.fallbackSubtotal || 2500;
      const fee = input.fallbackDeliveryFee || 0;
      const mockNum = 1000 + Math.floor(Math.random() * 900);
      return {
        orderId: `dev-${Date.now()}`,
        orderNumber: mockNum,
        total: subtotal + fee,
        isSimulated: true,
      };
    }
    throw err;
  }
}

export interface TrackOrderOutput {
  orderNumber: number;
  status: string;
  total: number;
  createdAt: string;
}

/**
 * Looks up order status using the secure `track_order` RPC (order number + phone).
 */
export async function trackOrderLookup(
  orderNumber: number,
  phone: string
): Promise<TrackOrderOutput | null> {
  try {
    const { data, error } = await supabase.rpc('track_order', {
      p_order_number: orderNumber,
      p_phone: phone.trim(),
    });

    if (error) {
      console.warn('[Nestora API] track_order error:', error.message);
      return null;
    }

    if (!data || data.length === 0) {
      return null;
    }

    const row = data[0];
    return {
      orderNumber: Number(row.o_number),
      status: row.o_status,
      total: Number(row.o_total),
      createdAt: row.o_created_at,
    };
  } catch (err) {
    console.warn('[Nestora API] Exception in track_order:', err);
    return null;
  }
}

// -------------------------------------------------------------------------
// Helper fallbacks (ensuring zero UI breaks while owner runs seed.sql)
// -------------------------------------------------------------------------

function convertSampleCategories(): CategoryRow[] {
  const now = new Date().toISOString();
  // Offline fallback mirrors the two-tier structure:
  // - Top-level (parent_id: null) -> Mobile "Shop by Category"
  // - Subcategories (parent_id != null) -> PC "Shop by Everyday Needs"
  return [
    {
      id: 'parent-baby-care',
      name: 'Baby Care',
      slug: 'baby-care',
      description: 'Gentle everyday essentials for your little one.',
      image_url: null,
      sort_order: 1,
      is_active: true,
      parent_id: null,
      created_at: now,
    },
    {
      id: 'parent-mother-care',
      name: 'Mother Care',
      slug: 'mother-care',
      description: 'Comforting maternity, nursing, and postpartum care.',
      image_url: null,
      sort_order: 2,
      is_active: true,
      parent_id: null,
      created_at: now,
    },
    {
      id: 'cat-1',
      name: 'Diapers & Wipes',
      slug: 'diapers-wipes',
      description: sampleCategories[0]?.description || null,
      image_url: '/placeholder-diapers.svg',
      sort_order: 1,
      is_active: true,
      parent_id: 'parent-baby-care',
      created_at: now,
    },
    {
      id: 'cat-3',
      name: 'Baby Feeding',
      slug: 'feeding-nutrition',
      description: sampleCategories[2]?.description || null,
      image_url: '/placeholder-formula.svg',
      sort_order: 2,
      is_active: true,
      parent_id: 'parent-baby-care',
      created_at: now,
    },
    {
      id: 'cat-2',
      name: 'Bath & Skin Care',
      slug: 'baby-skincare',
      description: sampleCategories[1]?.description || null,
      image_url: '/placeholder-baby-wash.svg',
      sort_order: 3,
      is_active: true,
      parent_id: 'parent-baby-care',
      created_at: now,
    },
    {
      id: 'cat-clothing',
      name: 'Baby Clothing',
      slug: 'baby-clothing',
      description: 'Soft breathable cotton rompers and swaddles.',
      image_url: '/placeholder-lotion.svg',
      sort_order: 4,
      is_active: true,
      parent_id: 'parent-baby-care',
      created_at: now,
    },
    {
      id: 'cat-maternity',
      name: 'Maternity Care',
      slug: 'maternity-care',
      description: sampleCategories[3]?.description || null,
      image_url: '/placeholder-nipple-butter.svg',
      sort_order: 5,
      is_active: true,
      parent_id: 'parent-mother-care',
      created_at: now,
    },
    {
      id: 'cat-nursing',
      name: 'Nursing Essentials',
      slug: 'nursing-essentials',
      description: 'Organic balms, nursing pads, and comforting care.',
      image_url: '/placeholder-wipes.svg',
      sort_order: 6,
      is_active: true,
      parent_id: 'parent-mother-care',
      created_at: now,
    },
  ];
}

function filterSampleProducts(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): ProductWithCategory[] {
  let list = sampleProducts.map((p) => ({
    id: p.id,
    category_id: null,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compare_at_price: p.compareAtPrice ?? null,
    stock: p.stock,
    images: [p.imageUrl],
    is_active: true,
    is_featured: p.isFeatured,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: {
      id: `cat-${p.categorySlug}`,
      name: p.categoryName,
      slug: p.categorySlug,
      description: null,
      image_url: null,
      sort_order: 1,
      is_active: true,
      parent_id: null,
      created_at: new Date().toISOString(),
    },
  }));

  if (options?.categorySlug) {
    if (options.categorySlug === 'baby-care') {
      list = list.filter((p) => p.category?.slug !== 'mother-care');
    } else {
      list = list.filter((p) => p.category?.slug === options.categorySlug);
    }
  }

  if (options?.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  if (options?.limit) {
    list = list.slice(0, options.limit);
  }

  return list;
}

function findSampleProduct(slug: string): ProductWithCategory | null {
  const all = filterSampleProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

/**
 * Fetch bestsellers for the homepage (RPC get_bestsellers).
 * Runs RPC and newest-products query in parallel to eliminate sequential waterfall latency.
 */
export async function getHomepageBestsellers(
  limit = 8
): Promise<{ isBestsellers: boolean; products: ProductWithCategory[] }> {
  return cachedRequest(`bestsellers:${limit}`, async () => {
    const rpcClient = supabase as unknown as {
      rpc: (
        name: string,
        params: Record<string, unknown>
      ) => PromiseLike<{
        data: Array<{ product_id: string }> | null;
        error: { message: string } | null;
      }>;
    };

    // Fire RPC and newest-products query simultaneously with hard 3.5s cap
    const [rpcRes, newestRes] = await Promise.allSettled([
      withTimeout(rpcClient.rpc('get_bestsellers', { p_limit: limit })),
      withTimeout(
        supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('is_active', true)
          .gt('stock', 0)
          .order('created_at', { ascending: false })
          .limit(limit)
      ),
    ]);

    if (rpcRes.status === 'fulfilled') {
      const { data: rpcData, error: rpcError } = rpcRes.value;
      if (!rpcError && Array.isArray(rpcData) && rpcData.length >= 4) {
        const ids = rpcData.map((row) => row.product_id);
        const { data: productsData, error: productsError } = await withTimeout(
          supabase
            .from('products')
            .select('*, category:categories(*)')
            .in('id', ids)
            .eq('is_active', true)
            .gt('stock', 0)
        );

        if (!productsError && productsData && productsData.length >= 4) {
          const idMap = new Map(ids.map((id, index) => [id, index]));
          const sorted = (productsData as unknown as ProductWithCategory[]).sort(
            (a, b) => (idMap.get(a.id) ?? 999) - (idMap.get(b.id) ?? 999)
          );
          return { isBestsellers: true, products: sorted };
        }
      }
    }

    if (newestRes.status === 'fulfilled') {
      const { data, error } = newestRes.value;
      if (!error && data && data.length > 0) {
        return { isBestsellers: false, products: data as unknown as ProductWithCategory[] };
      }
    }

    const sample = filterSampleProducts({ limit }).filter((p) => p.stock > 0);
    return { isBestsellers: false, products: sample };
  });
}

/**
 * Addendum 5 Section 5: Batch image fallback query (ONE query per page).
 * Given a list of categories/subcategories to display as CategoryTiles,
 * fetches the newest active, in-stock products across those categories (and their children)
 * and returns a map of { [categoryId]: firstProductImageUrl } plus active product counts.
 */
export async function getCategoryTileFallbackData(
  tileCategories: CategoryRow[],
  allCategories: CategoryRow[] = []
): Promise<{
  imageByCategoryId: Record<string, string>;
  countByCategoryId: Record<string, number>;
}> {
  if (!tileCategories || tileCategories.length === 0) {
    return { imageByCategoryId: {}, countByCategoryId: {} };
  }

  // Collect all tile category IDs plus any child subcategory IDs (for parent category tiles)
  const parentByChildId = new Map<string, string>();
  const queryCategoryIds = new Set<string>();

  for (const cat of tileCategories) {
    queryCategoryIds.add(cat.id);
    if (!cat.parent_id) {
      for (const candidate of allCategories) {
        if (candidate.parent_id === cat.id && candidate.is_active) {
          queryCategoryIds.add(candidate.id);
          parentByChildId.set(candidate.id, cat.id);
        }
      }
    }
  }

  const idsArray = Array.from(queryCategoryIds);
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const validUuidIds = idsArray.filter((id) => uuidRegex.test(id));

  if (validUuidIds.length > 0) {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('products')
          .select('category_id, images')
          .in('category_id', validUuidIds)
          .eq('is_active', true)
          .gt('stock', 0)
          .order('created_at', { ascending: false })
      );

      if (!error && data && data.length > 0) {
        const imageByCategoryId: Record<string, string> = {};
        const countByCategoryId: Record<string, number> = {};

        for (const row of data as Array<{ category_id: string | null; images: string[] | null }>) {
          if (!row.category_id) continue;

          countByCategoryId[row.category_id] = (countByCategoryId[row.category_id] || 0) + 1;
          const parentId = parentByChildId.get(row.category_id);
          if (parentId) {
            countByCategoryId[parentId] = (countByCategoryId[parentId] || 0) + 1;
          }

          const firstImg = Array.isArray(row.images)
            ? row.images.find((url) => typeof url === 'string' && url.trim().length > 0)
            : undefined;

          if (firstImg) {
            if (!imageByCategoryId[row.category_id]) {
              imageByCategoryId[row.category_id] = firstImg;
            }
            if (parentId && !imageByCategoryId[parentId]) {
              imageByCategoryId[parentId] = firstImg;
            }
          }
        }

        return { imageByCategoryId, countByCategoryId };
      }
    } catch (err) {
      console.warn('[Nestora API] Exception fetching category tile fallback images:', err);
    }
  }

  // Offline / sample data fallback
  const imageByCategoryId: Record<string, string> = {};
  const countByCategoryId: Record<string, number> = {};
  for (const cat of tileCategories) {
    const matching = filterSampleProducts({ categorySlug: cat.slug }).filter((p) => p.stock > 0);
    countByCategoryId[cat.id] = matching.length;
    const firstWithImg = matching.find((p) => p.images && p.images[0]);
    if (firstWithImg?.images?.[0]) {
      imageByCategoryId[cat.id] = firstWithImg.images[0];
    }
  }

  return { imageByCategoryId, countByCategoryId };
}
