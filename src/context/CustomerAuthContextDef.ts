import { createContext } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import type { CustomerProfileRow, CustomerProfileUpdate } from '@/types/database';

export interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  honeypot?: string;
}

export interface CustomerAuthContextType {
  user: User | null;
  session: Session | null;
  profile: CustomerProfileRow | null;
  isLoading: boolean;
  activeOrdersCount: number;
  pendingReviewsCount: number;
  signUp: (params: SignUpParams) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<CustomerProfileUpdate>) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
  refreshActiveOrdersCount: () => Promise<void>;
  refreshPendingReviewsCount: () => Promise<void>;
}

export const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);
