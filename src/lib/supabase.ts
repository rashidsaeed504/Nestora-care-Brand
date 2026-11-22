import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  if (import.meta.env.DEV) {
    console.warn(
      '[Nestora] Missing Supabase environment variables. Please check .env for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
}

/**
 * Supabase client typed strictly against our Postgres schema.
 * Security rule: Only the anon key is ever used in the browser.
 */
export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
