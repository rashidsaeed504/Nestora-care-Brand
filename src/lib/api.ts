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

    const { data, error } = await query;

    if (error) {
      console.warn('[Nestora API] Error fetching products, using fallback:', error.message);
      return filterSampleProducts(options);
    }

    if (data && data.length > 0) {
      const items = data as unknown as ProductWithCategory[];
      // If categorySlug was requested, filter on the joined category slug
      if (options?.categorySlug) {
        const filtered = items.filter(
          (p) => p.category && p.category.slug === options.categorySlug
        );
        return filtered.length > 0 ? filtered : items;
      }
      return items;
    }

    // Database is connected but empty: fallback to sample data
    return filterSampleProducts(options);
  } catch (err) {
    console.warn('[Nestora API] Exception fetching products, using fallback:', err);
    return filterSampleProducts(options);
  }
}

/**
 * Fetch a single product by slug, including joined category info.
 */
export async function getProductBySlug(slug: string): Promise<ProductWithCategory | null> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.warn('[Nestora API] Error fetching product by slug, using fallback:', error.message);
      return findSampleProduct(slug);
    }

    if (data) {
      return data as unknown as ProductWithCategory;
    }

    return findSampleProduct(slug);
  } catch (err) {
    console.warn('[Nestora API] Exception fetching product by slug, using fallback:', err);
    return findSampleProduct(slug);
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
