import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('placeholder.supabase.co')
);

if (!isSupabaseConfigured) {
  console.warn(
    '[Nestora] Missing Supabase environment variables. Check .env (local) or Netlify Environment Variables for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild.'
  );
}

/**
 * Custom fetch with a timeout on public read-only PostgREST GET requests,
 * preventing slow/offline networks from stalling storefront sections on
 * skeletons for 15–30 seconds while never interrupting Auth (/auth/v1/)
 * or Storage (/storage/v1/) requests.
 */
const timedFetch: typeof fetch = (input, init) => {
  const method = (
    init?.method ||
    (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET')
  ).toUpperCase();

  const url =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url;

  // Never abort non-GET requests, Auth requests, or Storage requests
  if (method !== 'GET' || url.includes('/auth/v1/') || url.includes('/storage/v1/')) {
    return fetch(input, init);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  // Forward any caller abort signal as well
  const callerSignal = init?.signal;
  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  return fetch(input, { ...init, signal: controller.signal }).finally(() => {
    clearTimeout(timeoutId);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  });
};

/**
 * Supabase client typed strictly against our Postgres schema.
 * Security rule: Only the anon key is ever used in the browser.
 */
export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    global: {
      fetch: timedFetch,
    },
  }
);
