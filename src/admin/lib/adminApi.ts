import { supabase } from '@/lib/supabase';
import { invalidateStorefrontCache } from '@/lib/api';
import type {
  CategoryRow,
  CategoryUpdate,
  ProductRow,
  ProductUpdate,
  ProductWithCategory,
  SettingsRow,
  OrderRow,
  OrderItemRow,
  OrderStatus,
  ReviewRow,
} from '@/types/database';

export interface OrderWithItems extends OrderRow {
  items: OrderItemRow[];
}

export interface DashboardStats {
  todayOrdersCount: number;
  todayRevenue: number;
  pendingOrdersCount: number;
  lowStockProducts: ProductRow[];
  recentOrders: OrderRow[];
  newReviewsCount: number;
}

// -------------------------------------------------------------------------
// 1. Image Compression (Max 1200px, WebP format) & Storage Upload
// -------------------------------------------------------------------------

/**
 * Compresses an image file in the browser using HTML5 Canvas to WebP (max 1200px).
 */
export async function compressImageToWebP(file: File, maxDimension = 1200): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Scale proportionally if either dimension exceeds maxDimension
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('WebP image compression failed'));
            }
          },
          'image/webp',
          0.85
        );
      };
      img.onerror = () => reject(new Error('Failed to load image for compression'));
      img.src = readerEvent.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses and uploads an image to the Supabase `product-images` storage bucket.
 * Returns the public image URL.
 */
export async function uploadProductImage(file: File): Promise<string> {
  // Compress to WebP (max 1200px)
  const webpBlob = await compressImageToWebP(file, 1200);

  const cleanName = file.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  const fileName = `prod-${Date.now()}-${cleanName.slice(0, 16)}.webp`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(fileName, webpBlob, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
  return data.publicUrl;
}

const ALLOWED_CATEGORY_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_CATEGORY_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates, resizes to max 800px WebP (quality 0.85), and uploads a category tile image
 * to `product-images` bucket under `categories/<categoryId>-<timestamp>.webp`.
 */
export async function uploadCategoryImage(file: File, categoryId: string): Promise<string> {
  if (!ALLOWED_CATEGORY_IMAGE_TYPES.has(file.type)) {
    throw new Error('Please choose a JPG, PNG, or WebP image.');
  }
  if (file.size > MAX_CATEGORY_IMAGE_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }

  const webpBlob = await compressImageToWebP(file, 800);
  const safeId = categoryId.replace(/[^a-zA-Z0-9_-]/g, '');
  const objectPath = `categories/${safeId}-${Date.now()}.webp`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(objectPath, webpBlob, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(objectPath);
  return data.publicUrl;
}

/**
 * Best-effort removal of an old storage object in `product-images` from its public URL.
 * Only call after the new URL (or null) has already been persisted to the database.
 */
export async function deleteCategoryImageObject(publicUrl: string | null | undefined): Promise<void> {
  if (!publicUrl) return;
  try {
    const marker = '/product-images/';
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return;
    const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
    if (!objectPath.startsWith('categories/')) return;
    await supabase.storage.from('product-images').remove([objectPath]);
  } catch {
    // Best-effort cleanup: ignore failures
  }
}

// -------------------------------------------------------------------------
// 2. Dashboard Statistics
// -------------------------------------------------------------------------

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = today.toISOString();

  // 1. Orders
  const { data: allOrders, error: ordersErr } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (ordersErr) {
    console.warn('[Admin API] Error fetching orders for dashboard:', ordersErr.message);
  }

  const orders = allOrders || [];
  const todayOrders = orders.filter((o) => o.created_at >= todayIso && o.status !== 'cancelled');
  const todayOrdersCount = todayOrders.length;
  const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'new').length;
  const recentOrders = orders.slice(0, 5);

  // 2. Low Stock Products (stock <= 5 and active)
  const { data: lowStock } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .lte('stock', 5)
    .order('stock', { ascending: true })
    .limit(10);

  // 3. New Reviews in last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const { count: newReviewsCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', sevenDaysAgo.toISOString());

  return {
    todayOrdersCount,
    todayRevenue,
    pendingOrdersCount,
    lowStockProducts: lowStock || [],
    recentOrders,
    newReviewsCount: newReviewsCount || 0,
  };
}

// -------------------------------------------------------------------------
// 3. Products Management
// -------------------------------------------------------------------------

export async function getAdminProducts(): Promise<ProductWithCategory[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as unknown as ProductWithCategory[];
}

export interface ProductFormData {
  name: string;
  slug: string;
  category_id: string | null;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
}

export async function createProduct(payload: ProductFormData): Promise<ProductRow> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      category_id: payload.category_id || null,
      description: payload.description ? payload.description.trim() : null,
      price: payload.price,
      compare_at_price: payload.compare_at_price || null,
      stock: payload.stock,
      images: payload.images,
      is_active: payload.is_active,
      is_featured: payload.is_featured,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateProduct(
  id: string,
  payload: Partial<ProductFormData>
): Promise<ProductRow> {
  const updates: ProductUpdate = {};
  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.slug !== undefined) updates.slug = payload.slug.trim().toLowerCase();
  if (payload.category_id !== undefined) updates.category_id = payload.category_id || null;
  if (payload.description !== undefined)
    updates.description = payload.description ? payload.description.trim() : null;
  if (payload.price !== undefined) updates.price = payload.price;
  if (payload.compare_at_price !== undefined) updates.compare_at_price = payload.compare_at_price;
  if (payload.stock !== undefined) updates.stock = payload.stock;
  if (payload.images !== undefined) updates.images = payload.images;
  if (payload.is_active !== undefined) updates.is_active = payload.is_active;
  if (payload.is_featured !== undefined) updates.is_featured = payload.is_featured;

  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('products').update({ is_active: isActive }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// -------------------------------------------------------------------------
// 4. Categories Management
// -------------------------------------------------------------------------

export function mapCategoryError(err: unknown): string {
  if (!err) return 'An unexpected error occurred.';
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();

  if (msg.includes('category_depth')) {
    return "A subcategory can't have its own subcategories.";
  }
  if (msg.includes('category_has_children')) {
    return "This category has subcategories, so it can't become one.";
  }
  if (msg.includes('category_parent_self')) {
    return 'A category cannot be its own parent.';
  }
  if (msg.includes('categories_slug_key') || (msg.includes('duplicate key') && msg.includes('slug'))) {
    return 'A category with this slug already exists.';
  }
  if (
    msg.includes('categories_parent_id_fkey') ||
    (msg.includes('foreign key') && (msg.includes('parent_id') || msg.includes('categories')))
  ) {
    return 'Move or delete its subcategories first.';
  }
  if (msg.includes('not_authenticated') || msg.includes('permission denied')) {
    return 'You must be signed in as an administrator to perform this action.';
  }
  return err instanceof Error ? err.message : String(err);
}

export async function getAdminCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw new Error(mapCategoryError(error));
  return data || [];
}

export interface CategoryFormData {
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  parent_id?: string | null;
  image_url?: string | null;
}

export async function createCategory(payload: CategoryFormData): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description ? payload.description.trim() : null,
      sort_order: payload.sort_order,
      is_active: payload.is_active,
      parent_id: payload.parent_id || null,
      image_url: payload.image_url ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(mapCategoryError(error));
  invalidateStorefrontCache();
  return data;
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryFormData>
): Promise<CategoryRow> {
  const updates: CategoryUpdate = {};
  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.slug !== undefined) updates.slug = payload.slug.trim().toLowerCase();
  if (payload.description !== undefined)
    updates.description = payload.description ? payload.description.trim() : null;
  if (payload.sort_order !== undefined) updates.sort_order = payload.sort_order;
  if (payload.is_active !== undefined) updates.is_active = payload.is_active;
  if (payload.parent_id !== undefined) updates.parent_id = payload.parent_id;
  if (payload.image_url !== undefined) updates.image_url = payload.image_url;

  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(mapCategoryError(error));
  invalidateStorefrontCache();
  return data;
}

export async function toggleCategoryActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('categories').update({ is_active: isActive }).eq('id', id);
  if (error) throw new Error(mapCategoryError(error));
  invalidateStorefrontCache();
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(mapCategoryError(error));
  invalidateStorefrontCache();
}

export async function reorderCategorySiblings(
  categoryId: string,
  direction: 'up' | 'down'
): Promise<void> {
  const categories = await getAdminCategories();
  const current = categories.find((c) => c.id === categoryId);
  if (!current) return;

  const siblings = categories
    .filter((c) => (c.parent_id || null) === (current.parent_id || null))
    .sort((a, b) => a.sort_order - b.sort_order);

  const currentIndex = siblings.findIndex((c) => c.id === categoryId);
  if (currentIndex === -1) return;

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= siblings.length) return;

  const target = siblings[targetIndex];
  let currentOrder = current.sort_order;
  let targetOrder = target.sort_order;

  if (currentOrder === targetOrder) {
    // Sibling sort_orders collided; assign distinct order numbers
    if (direction === 'up') {
      currentOrder = targetOrder - 1;
    } else {
      currentOrder = targetOrder + 1;
    }
  } else {
    // Swap
    const temp = currentOrder;
    currentOrder = targetOrder;
    targetOrder = temp;
  }

  const { error: err1 } = await supabase
    .from('categories')
    .update({ sort_order: currentOrder })
    .eq('id', current.id);
  if (err1) throw new Error(mapCategoryError(err1));

  const { error: err2 } = await supabase
    .from('categories')
    .update({ sort_order: targetOrder })
    .eq('id', target.id);
  if (err2) throw new Error(mapCategoryError(err2));
  invalidateStorefrontCache();
}

/**
 * Reorders Everyday Needs (all subcategories, regardless of parent department)
 * so the admin can control the exact left-to-right display order on PC homepage.
 */
export async function reorderEverydayNeeds(
  categoryId: string,
  direction: 'up' | 'down'
): Promise<void> {
  const categories = await getAdminCategories();
  const needs = categories
    .filter((c) => Boolean(c.parent_id))
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));

  const currentIndex = needs.findIndex((c) => c.id === categoryId);
  if (currentIndex === -1) return;

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= needs.length) return;

  // Normalize sequential sort_orders and swap the two entries cleanly
  const reordered = [...needs];
  const [moved] = reordered.splice(currentIndex, 1);
  reordered.splice(targetIndex, 0, moved);

  await Promise.all(
    reordered.map(async (item, index) => {
      const nextOrder = index + 1;
      if (item.sort_order !== nextOrder) {
        const { error } = await supabase
          .from('categories')
          .update({ sort_order: nextOrder })
          .eq('id', item.id);
        if (error) throw new Error(mapCategoryError(error));
      }
    })
  );
  invalidateStorefrontCache();
}

export async function getCategoryProductCount(id: string): Promise<number> {
  const { count, error } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('category_id', id);

  if (error) throw new Error(error.message);
  return count || 0;
}

// -------------------------------------------------------------------------
// 5. Orders Management
// -------------------------------------------------------------------------

export async function getAdminOrders(
  statusFilter?: OrderStatus | 'all',
  search?: string
): Promise<OrderWithItems[]> {
  let query = supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .order('created_at', { ascending: false });

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter);
  }

  if (search && search.trim().length > 0) {
    const s = search.trim();
    // Search by customer name, phone, or area
    query = query.or(`customer_name.ilike.%${s}%,phone.ilike.%${s}%,area.ilike.%${s}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []) as unknown as OrderWithItems[];
}

export async function updateOrderStatus(id: string, newStatus: OrderStatus): Promise<void> {
  const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', id);

  if (error) {
    if (error.message.includes('order_status_final')) {
      throw new Error('This order is delivered or cancelled and its status is locked.');
    }
    throw new Error(error.message);
  }
}

// -------------------------------------------------------------------------
// 6. Settings Management
// -------------------------------------------------------------------------

export async function getAdminSettings(): Promise<SettingsRow> {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateAdminSettings(settings: {
  store_open?: boolean;
  same_day_cutoff?: string;
  delivery_fee?: number;
  free_delivery_above?: number | null;
  whatsapp_number?: string | null;
}): Promise<SettingsRow> {
  const { data, error } = await supabase
    .from('settings')
    .update(settings)
    .eq('id', 1)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// -------------------------------------------------------------------------
// 7. Reviews Management
// -------------------------------------------------------------------------

export interface AdminReviewWithProduct extends ReviewRow {
  product?: {
    id: string;
    name: string;
    slug: string;
    images: string[];
  } | null;
}

export interface AdminReviewsFilter {
  productId?: string;
  rating?: number;
  isVisible?: boolean;
  search?: string;
}

export async function getAdminReviews(
  filter?: AdminReviewsFilter
): Promise<AdminReviewWithProduct[]> {
  let query = supabase
    .from('reviews')
    .select('*, product:products(id, name, slug, images)')
    .order('created_at', { ascending: false });

  if (filter?.productId) {
    query = query.eq('product_id', filter.productId);
  }
  if (filter?.rating && filter.rating > 0) {
    query = query.eq('rating', filter.rating);
  }
  if (filter?.isVisible !== undefined) {
    query = query.eq('is_visible', filter.isVisible);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const reviews = (data || []) as unknown as AdminReviewWithProduct[];

  if (filter?.search && filter.search.trim()) {
    const term = filter.search.toLowerCase().trim();
    return reviews.filter(
      (r) =>
        r.reviewer_name.toLowerCase().includes(term) ||
        (r.title && r.title.toLowerCase().includes(term)) ||
        (r.body && r.body.toLowerCase().includes(term)) ||
        (r.product?.name && r.product.name.toLowerCase().includes(term))
    );
  }

  return reviews;
}

export async function setReviewVisibility(reviewId: string, isVisible: boolean): Promise<void> {
  const { error } = await supabase
    .from('reviews')
    .update({ is_visible: isVisible })
    .eq('id', reviewId);

  if (error) throw new Error(error.message);
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId);

  if (error) throw new Error(error.message);
}
