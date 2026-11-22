import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'nestora_pending_claims';

export interface PendingOrderClaim {
  order_number: number;
  claim_token: string;
}

/**
 * Safely retrieve all pending guest order claims from localStorage.
 */
export function getPendingOrderClaims(): PendingOrderClaim[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.order_number === 'number' &&
          typeof item.claim_token === 'string' &&
          item.claim_token.length >= 16
      );
    }
    return [];
  } catch (err) {
    console.warn('[OrderClaims] Failed to parse pending claims:', err);
    return [];
  }
}

/**
 * Save a newly placed guest order claim token to localStorage.
 * Security rule: Never log the token or display it in the UI/URL.
 */
export function savePendingOrderClaim(orderNumber: number, claimToken: string): void {
  if (typeof window === 'undefined') return;
  if (!orderNumber || !claimToken || claimToken.length < 16) return;

  try {
    const current = getPendingOrderClaims();
    // Prevent duplicate entries for the same order number
    const filtered = current.filter((item) => item.order_number !== orderNumber);
    filtered.push({
      order_number: Number(orderNumber),
      claim_token: claimToken,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.warn('[OrderClaims] Failed to save pending claim:', err);
  }
}

/**
 * Attempt to claim all pending guest orders for the currently authenticated user.
 * - If claimed (true) or invalid/already claimed (false): remove from storage.
 * - If network error: keep in storage to retry on next restore/connection.
 * Returns the list of successfully claimed order numbers.
 */
export async function processPendingOrderClaims(): Promise<number[]> {
  if (typeof window === 'undefined') return [];

  const pending = getPendingOrderClaims();
  if (pending.length === 0) return [];

  // Verify that an active session exists before making RPC calls
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData?.session?.user) {
    return [];
  }

  const successfullyClaimed: number[] = [];
  const remaining: PendingOrderClaim[] = [];

  for (const item of pending) {
    try {
      type ClaimOrderResult = boolean;
      const { data, error } = await (
        supabase.rpc as unknown as (
          name: string,
          params: Record<string, unknown>
        ) => Promise<{ data: ClaimOrderResult | null; error: { message: string } | null }>
      )('claim_order', {
        p_order_number: item.order_number,
        p_claim_token: item.claim_token,
      });

      if (error) {
        // Network or fetch error: keep in localStorage to retry later
        const isNetworkError =
          error.message.includes('fetch') ||
          error.message.includes('network') ||
          error.message.includes('Failed to fetch');

        if (isNetworkError) {
          remaining.push(item);
        } else {
          // SQL/Auth error or rejected: remove entry
          console.warn(`[OrderClaims] Claim rejected for #${item.order_number}:`, error.message);
        }
      } else if (data === true) {
        // Successfully linked to account!
        successfullyClaimed.push(item.order_number);
      } else {
        // Returned false (e.g. invalid token, already claimed by another account, or already linked)
        // Entry is spent; do not keep in storage.
        console.warn(`[OrderClaims] Order #${item.order_number} could not be claimed (invalid or already claimed).`);
      }
    } catch (err: unknown) {
      // Network exception: keep in localStorage to retry
      console.warn(`[OrderClaims] Network error while claiming #${item.order_number}, retaining:`, err);
      remaining.push(item);
    }
  }

  try {
    if (remaining.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (err) {
    console.warn('[OrderClaims] Failed to update storage:', err);
  }

  return successfullyClaimed;
}
