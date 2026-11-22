import { supabase } from '@/lib/supabase';
import type { CategoryRow, ProductWithCategory, SettingsRow } from '@/types/database';
import { sampleCategories, sampleProducts } from '@/data/sampleData';

/**
 * Fetch active categories ordered by sort_order.
 * Falls back to sampleCategories if database is empty or not yet seeded.
 */
export async function getCategories(): Promise<CategoryRow[]> {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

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
}

/**
 * Fetch active products, optionally filtering by category slug or featured status.
 * Falls back to sampleProducts if database is empty or not yet seeded.
 */
export async function getProducts(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<ProductWithCategory[]> {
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
      // Find the requested category and any of its children
      const { data: targetCat } = await supabase
        .from('categories')
        .select('id, slug, parent_id')
        .eq('slug', options.categorySlug)
        .maybeSingle();

      if (targetCat) {
        // Find child subcategories belonging to this category
        const { data: children } = await supabase
          .from('categories')
          .select('id')
          .eq('parent_id', targetCat.id);

        const targetCategoryIds = [targetCat.id, ...(children || []).map((c) => c.id)];
        query = query.in('category_id', targetCategoryIds);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.warn('[Nestora API] Error fetching products, using fallback:', error.message);
      return filterSampleProducts(options);
    }

    if (data && data.length > 0) {
      return data as unknown as ProductWithCategory[];
    }

    // If an explicit category filter was requested and returned 0 products from database,
    // return an empty array (do not fallback to all sample products)
    if (options?.categorySlug) {
      return [];
    }

    // Database is connected but empty: fallback to sample data
    return filterSampleProducts(options);
  } catch (err) {
    console.warn('[Nestora API] Exception fetching products, using fallback:', err);
    return filterSampleProducts(options);
  }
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

    const { data, error } = await query.maybeSingle();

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
 * Fetch store settings (id = 1).
 */
export async function getSettings(): Promise<SettingsRow | null> {
  try {
    const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();

    if (error) {
      console.warn('[Nestora API] Error fetching settings:', error.message);
      return null;
    }

    return data;
  } catch (err) {
    console.warn('[Nestora API] Exception fetching settings:', err);
    return null;
  }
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
    type PlaceOrderRow = {
      o_id: string;
      o_number: number;
      o_total: number;
      o_claim_token?: string | null;
    };
    const { data, error } = await (
      supabase.rpc as unknown as (
        name: string,
        params: Record<string, unknown>
      ) => Promise<{
        data: PlaceOrderRow[] | null;
        error: { message: string; code?: string } | null;
      }>
    )('place_order', {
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
    type TrackOrderRow = {
      o_number: number;
      o_status: string;
      o_total: number;
      o_created_at: string;
    };
    const { data, error } = await (
      supabase.rpc as unknown as (
        name: string,
        params: Record<string, unknown>
      ) => Promise<{ data: TrackOrderRow[] | null; error: { message: string } | null }>
    )('track_order', {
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
  return sampleCategories.map((c, index) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image_url: null,
    sort_order: index + 1,
    is_active: true,
    parent_id: null,
    created_at: new Date().toISOString(),
  }));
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
      id: 'cat-sample',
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
    list = list.filter((p) => p.category?.slug === options.categorySlug);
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
