import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/store/cart';

export interface PlacedOrderReceipt {
  orderId: string;
  orderNumber: number;
  customerName: string;
  phone: string;
  area: string;
  address: string;
  notes?: string | null;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
}

interface OrderStoreState {
  lastOrder: PlacedOrderReceipt | null;
  setLastOrder: (order: PlacedOrderReceipt) => void;
  clearLastOrder: () => void;
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set) => ({
      lastOrder: null,
      setLastOrder: (order) => set({ lastOrder: order }),
      clearLastOrder: () => set({ lastOrder: null }),
    }),
    {
      name: 'nestora-last-order',
    }
  )
);
