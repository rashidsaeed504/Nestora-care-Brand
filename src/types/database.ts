export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type OrderStatus = 'new' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod';

export interface Database {
  public: {
    Tables: {
      customer_profiles: {
        Row: {
          user_id: string;
          full_name: string | null;
          phone: string | null;
          area: string | null;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          full_name?: string | null;
          phone?: string | null;
          area?: string | null;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          full_name?: string | null;
          phone?: string | null;
          area?: string | null;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          sort_order: number;
          is_active: boolean;
          parent_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          sort_order?: number;
          is_active?: boolean;
          parent_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          sort_order?: number;
          is_active?: boolean;
          parent_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          price: number;
          compare_at_price: number | null;
          stock: number;
          images: string[];
          is_active: boolean;
          is_featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          name: string;
          slug: string;
          description?: string | null;
          price: number;
          compare_at_price?: number | null;
          stock?: number;
          images?: string[];
          is_active?: boolean;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string | null;
          name?: string;
          slug?: string;
          description?: string | null;
          price?: number;
          compare_at_price?: number | null;
          stock?: number;
          images?: string[];
          is_active?: boolean;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          id: number;
          store_open: boolean;
          same_day_cutoff: string; // e.g. "18:00:00"
          delivery_fee: number;
          free_delivery_above: number | null;
          whatsapp_number: string | null;
          updated_at: string;
        };
        Insert: {
          id?: number;
          store_open?: boolean;
          same_day_cutoff?: string;
          delivery_fee?: number;
          free_delivery_above?: number | null;
          whatsapp_number?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: number;
          store_open?: boolean;
          same_day_cutoff?: string;
          delivery_fee?: number;
          free_delivery_above?: number | null;
          whatsapp_number?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          claim_token: string | null;
          order_number: number;
          customer_name: string;
          phone: string;
          area: string;
          address: string;
          notes: string | null;
          status: OrderStatus;
          payment_method: PaymentMethod;
          subtotal: number;
          delivery_fee: number;
          total: number;
          confirmed_at: string | null;
          out_for_delivery_at: string | null;
          delivered_at: string | null;
          cancelled_at: string | null;
          review_prompt_seen_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          claim_token?: string | null;
          order_number?: never; // generated always as identity
          customer_name: string;
          phone: string;
          area: string;
          address: string;
          notes?: string | null;
          status?: OrderStatus;
          payment_method?: PaymentMethod;
          subtotal: number;
          delivery_fee?: number;
          total: number;
          confirmed_at?: string | null;
          out_for_delivery_at?: string | null;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          review_prompt_seen_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          claim_token?: string | null;
          order_number?: never;
          customer_name?: string;
          phone?: string;
          area?: string;
          address?: string;
          notes?: string | null;
          status?: OrderStatus;
          payment_method?: PaymentMethod;
          subtotal?: number;
          delivery_fee?: number;
          total?: number;
          confirmed_at?: string | null;
          out_for_delivery_at?: string | null;
          delivered_at?: string | null;
          cancelled_at?: string | null;
          review_prompt_seen_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          line_total: number; // generated stored column
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          unit_price: number;
          quantity: number;
          line_total?: never;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_name?: string;
          unit_price?: number;
          quantity?: number;
          line_total?: never;
        };
        Relationships: [];
      };
      admins: {
        Row: {
          user_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          order_id: string | null;
          rating: number;
          title: string | null;
          body: string | null;
          reviewer_name: string;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id?: string;
          order_id?: string | null;
          rating: number;
          title?: string | null;
          body?: string | null;
          reviewer_name?: string;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          order_id?: string | null;
          rating?: number;
          title?: string | null;
          body?: string | null;
          reviewer_name?: string;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      product_review_stats: {
        Row: {
          product_id: string;
          rating_avg: number | null;
          rating_count: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      place_order: {
        Args: {
          p_customer_name: string;
          p_phone: string;
          p_area: string;
          p_address: string;
          p_notes: string | null;
          p_items: Json; // [{"product_id": "<uuid>", "quantity": 2}]
        };
        Returns: {
          o_id: string;
          o_number: number;
          o_total: number;
          o_claim_token: string | null;
        }[];
      };
      claim_order: {
        Args: {
          p_order_number: number;
          p_claim_token: string;
        };
        Returns: boolean;
      };
      track_order: {
        Args: {
          p_order_number: number;
          p_phone: string;
        };
        Returns: {
          o_number: number;
          o_status: string;
          o_total: number;
          o_created_at: string;
        }[];
      };
      has_purchased: {
        Args: {
          p_product_id: string;
        };
        Returns: boolean;
      };
      submit_review: {
        Args: {
          p_product_id: string;
          p_rating: number;
          p_title: string | null;
          p_body: string | null;
        };
        Returns: string;
      };
      pending_review_items: {
        Args: Record<string, never>;
        Returns: {
          r_order_id: string;
          r_order_number: number;
          r_product_id: string;
          r_product_name: string;
          r_product_slug: string;
          r_image: string | null;
          r_delivered_at: string;
        }[];
      };
      reviewable_items: {
        Args: Record<string, never>;
        Returns: {
          r_order_id: string;
          r_order_number: number;
          r_product_id: string;
          r_product_name: string;
          r_product_slug: string;
          r_image: string | null;
          r_delivered_at: string;
        }[];
      };
      mark_review_prompt_seen: {
        Args: {
          p_order_id: string;
        };
        Returns: void;
      };
    };
  };
}

// Convenience Row types
export type CategoryRow = Database['public']['Tables']['categories']['Row'];
export type CategoryUpdate = Database['public']['Tables']['categories']['Update'];
export type ProductRow = Database['public']['Tables']['products']['Row'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];
export type SettingsRow = Database['public']['Tables']['settings']['Row'];
export type CustomerProfileRow = Database['public']['Tables']['customer_profiles']['Row'];
export type CustomerProfileUpdate = Database['public']['Tables']['customer_profiles']['Update'];
export type OrderRow = Database['public']['Tables']['orders']['Row'];
export type OrderItemRow = Database['public']['Tables']['order_items']['Row'];
export type ReviewRow = Database['public']['Tables']['reviews']['Row'];
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert'];
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update'];
export type ProductReviewStatsRow = Database['public']['Views']['product_review_stats']['Row'];
export type PendingReviewItem = Database['public']['Functions']['pending_review_items']['Returns'][number];
export type ReviewableItem = Database['public']['Functions']['reviewable_items']['Returns'][number];

// Explicit columns selected for public reviews
export interface PublicReview {
  id: string;
  product_id: string;
  rating: number;
  title: string | null;
  body: string | null;
  reviewer_name: string;
  created_at: string;
}

// Customer review item with embedded product details
export interface CustomerReviewItem {
  id: string;
  product_id: string;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: string;
  is_visible: boolean;
  products?: {
    name: string;
    slug: string;
    images: string[];
  } | null;
}

// Order with items join type
export interface OrderWithItems extends OrderRow {
  order_items: OrderItemRow[];
}

// Product with category join type
export interface ProductWithCategory extends ProductRow {
  category?: CategoryRow | null;
}
