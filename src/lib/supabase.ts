import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  // In development, warn if Supabase credentials are missing rather than breaking
  if (import.meta.env.DEV) {
    console.warn(
      '[Nestora] Supabase credentials not found. Copy .env.example to .env and configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
}

/**
 * Supabase client initialized strictly with the anon key.
 * Security rule: Only the anon key is ever used in browser / client code.
 */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
