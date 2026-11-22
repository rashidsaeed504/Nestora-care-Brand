import { supabase } from '@/lib/supabase';
import type { OrderWithItems, OrderRow, OrderItemRow } from '@/types/database';

export interface CustomerOrdersResponse {
  orders: OrderWithItems[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

/**
 * Fetch paginated orders for the authenticated customer
 * RLS enforces that customers can only read their own orders.
 */
export async function fetchCustomerOrders(
  page = 1,
  pageSize = 10
): Promise<CustomerOrdersResponse> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // 1. Fetch paginated orders
  const { data: ordersData, count, error: ordersError } = await supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (ordersError) {
    console.error('[customerOrders] Error fetching orders:', ordersError.message);
    throw new Error(ordersError.message);
  }

  const rawOrders: OrderRow[] = ordersData || [];
  const totalCount = count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  if (rawOrders.length === 0) {
    return {
      orders: [],
      totalCount,
      totalPages,
      currentPage: page,
    };
  }

  // 2. Fetch order items for the returned orders
  const orderIds = rawOrders.map((o) => o.id);
  const { data: itemsData, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .in('order_id', orderIds);

  if (itemsError) {
    console.warn('[customerOrders] Error fetching order items:', itemsError.message);
  }

  const rawItems: OrderItemRow[] = itemsData || [];

  const orders: OrderWithItems[] = rawOrders.map((order) => ({
    ...order,
    order_items: rawItems.filter((item) => item.order_id === order.id),
  }));

  return {
    orders,
    totalCount,
    totalPages,
    currentPage: page,
  };
}

/**
 * Fetch a single order by order number for the authenticated customer
 */
export async function fetchCustomerOrderDetail(
  orderNumber: number
): Promise<OrderWithItems | null> {
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber)
    .maybeSingle();

  if (orderError) {
    console.error('[customerOrders] Error fetching order detail:', orderError.message);
    throw new Error(orderError.message);
  }

  if (!orderData) {
    return null;
  }

  const { data: itemsData, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderData.id);

  if (itemsError) {
    console.warn('[customerOrders] Error fetching order detail items:', itemsError.message);
  }

  return {
    ...orderData,
    order_items: itemsData || [],
  };
}

/**
 * Fetch the most recent active order ('new', 'confirmed', 'out_for_delivery')
 * for the "Current order" card at the top of /account
 */
export async function fetchActiveCustomerOrder(): Promise<OrderWithItems | null> {
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .in('status', ['new', 'confirmed', 'out_for_delivery'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    console.warn('[customerOrders] Error fetching active order:', orderError.message);
    return null;
  }

  if (!orderData) {
    return null;
  }

  const { data: itemsData } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderData.id);

  return {
    ...orderData,
    order_items: itemsData || [],
  };
}
