import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { CustomerProfileRow, CustomerProfileUpdate } from '@/types/database';
import { useToast } from '@/hooks/useToast';
import { processPendingOrderClaims } from '@/lib/orderClaims';
import { fetchReviewableItems } from '@/lib/reviews';
import {
  CustomerAuthContext,
  type SignUpParams,
} from './CustomerAuthContextDef';

function mapAuthError(err?: { code?: string; message?: string } | null): string {
  if (!err) return 'Authentication failed. Please check credentials.';
  const code = (err.code || '').toLowerCase();
  const msg = (err.message || '').toLowerCase();

  if (
    code === 'email_provider_disabled' ||
    msg.includes('email_provider_disabled') ||
    msg.includes('email provider is disabled') ||
    msg.includes('email logins are disabled') ||
    msg.includes('email signups are disabled')
  ) {
    return 'Email sign-in is turned off in Supabase settings';
  }

  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Invalid email or password. Please try again.';
  }

  if (msg.includes('user already registered')) {
    return 'An account with this email already exists. Please sign in instead.';
  }

  return err.message || 'Authentication failed. Please try again.';
}

export const CustomerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<CustomerProfileRow | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeOrdersCount, setActiveOrdersCount] = useState<number>(0);
  const [pendingReviewsCount, setPendingReviewsCount] = useState<number>(0);

  // Throttling for sign-ups
  const lastSignupAttemptRef = useRef<number>(0);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('customer_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.warn('[CustomerAuth] Error fetching profile:', error.message);
        return;
      }
      setProfile(data || null);
    } catch (err) {
      console.warn('[CustomerAuth] Exception fetching profile:', err);
    }
  }, []);

  const fetchActiveOrdersCount = useCallback(async (userId: string) => {
    try {
      const { count, error } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .in('status', ['new', 'confirmed', 'out_for_delivery']);

      if (error) {
        console.warn('[CustomerAuth] Error fetching active orders count:', error.message);
        return;
      }
      setActiveOrdersCount(count || 0);
    } catch (err) {
      console.warn('[CustomerAuth] Exception fetching active orders count:', err);
    }
  }, []);

  const fetchPendingReviewsCount = useCallback(async () => {
    try {
      const items = await fetchReviewableItems();
      setPendingReviewsCount(items.length);
    } catch (err) {
      console.warn('[CustomerAuth] Exception fetching pending reviews count:', err);
    }
  }, []);

  // Process any pending guest order claims for the signed-in customer
  const handleProcessClaims = useCallback(
    async (userId: string) => {
      try {
        const claimedNumbers = await processPendingOrderClaims();
        if (claimedNumbers.length > 0) {
          for (const num of claimedNumbers) {
            showToast(`Order #${num} was added to your account`, 'success');
          }
          await Promise.all([
            fetchActiveOrdersCount(userId),
            fetchPendingReviewsCount(),
          ]);
          window.dispatchEvent(
            new CustomEvent('nestora_order_claimed', {
              detail: { orderNumbers: claimedNumbers },
            })
          );
        }
      } catch (err) {
        console.warn('[CustomerAuth] Error claiming pending orders:', err);
      }
    },
    [showToast, fetchActiveOrdersCount, fetchPendingReviewsCount]
  );

  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await fetchProfile(user.id);
    }
  }, [user?.id, fetchProfile]);

  const refreshActiveOrdersCount = useCallback(async () => {
    if (user?.id) {
      await fetchActiveOrdersCount(user.id);
    }
  }, [user?.id, fetchActiveOrdersCount]);

  const refreshPendingReviewsCount = useCallback(async () => {
    if (user?.id) {
      await fetchPendingReviewsCount();
    }
  }, [user?.id, fetchPendingReviewsCount]);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;

        setSession(data.session);
        setUser(data.session?.user || null);

        if (data.session?.user) {
          await Promise.all([
            fetchProfile(data.session.user.id),
            fetchActiveOrdersCount(data.session.user.id),
            fetchPendingReviewsCount(),
          ]);
          // Process any pending guest claims on session restore
          await handleProcessClaims(data.session.user.id);
        }
      } catch (err) {
        console.warn('[CustomerAuth] Init error:', err);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user || null);

      if (newSession?.user) {
        const userId = newSession.user.id;
        // Defer Supabase queries outside onAuthStateChange to avoid Supabase v2
        // Web Lock deadlocks during signInWithPassword / token refresh.
        setTimeout(() => {
          if (!mounted) return;
          void (async () => {
            try {
              await Promise.all([
                fetchProfile(userId),
                fetchActiveOrdersCount(userId),
                fetchPendingReviewsCount(),
              ]);
              // Process any pending guest claims after auth change
              await handleProcessClaims(userId);
            } catch (err) {
              console.warn('[CustomerAuth] Post-auth sync error:', err);
            } finally {
              if (mounted) {
                setIsLoading(false);
              }
            }
          })();
        }, 0);
      } else {
        setProfile(null);
        setActiveOrdersCount(0);
        setPendingReviewsCount(0);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [fetchProfile, fetchActiveOrdersCount, fetchPendingReviewsCount, handleProcessClaims]);

  // Synchronize review waiting count on review submissions, edits, or deletes
  useEffect(() => {
    if (!user) return;
    const onReviewUpdate = () => {
      fetchPendingReviewsCount();
    };
    window.addEventListener('nestora_review_updated', onReviewUpdate);
    return () => {
      window.removeEventListener('nestora_review_updated', onReviewUpdate);
    };
  }, [user, fetchPendingReviewsCount]);

  const signUp = useCallback(
    async (params: SignUpParams): Promise<{ success: boolean; error?: string }> => {
      // 1. Anti-bot honeypot check
      if (params.honeypot && params.honeypot.trim().length > 0) {
        // Silently reject bot submissions
        return { success: true };
      }

      // 2. Client-side throttling check (minimum 3 seconds between attempts)
      const now = Date.now();
      if (now - lastSignupAttemptRef.current < 3000) {
        return { success: false, error: 'Please wait a moment before trying again.' };
      }
      lastSignupAttemptRef.current = now;

      // 3. Validation
      const cleanName = params.fullName.trim();
      if (cleanName.length < 2 || cleanName.length > 100) {
        return { success: false, error: 'Full name must be between 2 and 100 characters.' };
      }
      if (params.password.length < 8) {
        return { success: false, error: 'Password must be at least 8 characters long.' };
      }

      const cleanPhone = params.phone ? params.phone.replace(/[\s-]/g, '') : '';
      if (cleanPhone && !/^03[0-9]{9}$/.test(cleanPhone)) {
        return {
          success: false,
          error: 'Please enter a valid 11-digit Pakistani mobile number (e.g. 03001234567).',
        };
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: params.email.trim(),
          password: params.password,
          options: {
            data: {
              full_name: cleanName,
              phone: cleanPhone || null,
            },
          },
        });

        if (error) {
          return { success: false, error: mapAuthError(error) };
        }

        if (data.user) {
          // Upsert customer_profiles record
          const { error: profileErr } = await supabase.from('customer_profiles').upsert({
            user_id: data.user.id,
            full_name: cleanName,
            phone: cleanPhone || null,
          });

          if (profileErr) {
            console.warn('[CustomerAuth] Could not create customer profile:', profileErr.message);
          } else {
            await fetchProfile(data.user.id);
          }
          await handleProcessClaims(data.user.id);
        }

        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign-up failed';
        return { success: false, error: message };
      }
    },
    [fetchProfile, handleProcessClaims]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          return { success: false, error: mapAuthError(error) };
        }

        if (data.user) {
          setUser(data.user);
          setSession(data.session);
          await Promise.all([
            fetchProfile(data.user.id),
            fetchActiveOrdersCount(data.user.id),
          ]);
          await handleProcessClaims(data.user.id);
        }

        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign-in failed';
        return { success: false, error: message };
      }
    },
    [fetchProfile, fetchActiveOrdersCount, handleProcessClaims]
  );

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      setActiveOrdersCount(0);
    } catch (err) {
      console.warn('[CustomerAuth] Sign-out error:', err);
    }
  }, []);

  const resetPasswordForEmail = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const redirectTo = `${window.location.origin}/reset-password`;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo,
        });

        if (error) {
          return { success: false, error: mapAuthError(error) };
        }

        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Password reset failed';
        return { success: false, error: message };
      }
    },
    []
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
      if (newPassword.length < 8) {
        return { success: false, error: 'Password must be at least 8 characters long.' };
      }

      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
          return { success: false, error: mapAuthError(error) };
        }
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Password update failed';
        return { success: false, error: message };
      }
    },
    []
  );

  const updateProfile = useCallback(
    async (
      updates: Partial<CustomerProfileUpdate>
    ): Promise<{ success: boolean; error?: string }> => {
      if (!user?.id) {
        return { success: false, error: 'You must be signed in to update your profile.' };
      }

      if (updates.full_name && (updates.full_name.trim().length < 2 || updates.full_name.trim().length > 100)) {
        return { success: false, error: 'Full name must be between 2 and 100 characters.' };
      }

      if (updates.phone) {
        const cleanPhone = updates.phone.replace(/[\s-]/g, '');
        if (!/^03[0-9]{9}$/.test(cleanPhone)) {
          return {
            success: false,
            error: 'Please enter a valid 11-digit Pakistani mobile number (e.g. 03001234567).',
          };
        }
      }

      try {
        const { error } = await supabase.from('customer_profiles').upsert({
          user_id: user.id,
          ...updates,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        await fetchProfile(user.id);
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Profile update failed';
        return { success: false, error: message };
      }
    },
    [user?.id, fetchProfile]
  );

  return (
    <CustomerAuthContext.Provider
      value={{
        user,
        session,
        profile,
        isLoading,
        activeOrdersCount,
        pendingReviewsCount,
        signUp,
        signIn,
        signOut,
        resetPasswordForEmail,
        updatePassword,
        updateProfile,
        refreshProfile,
        refreshActiveOrdersCount,
        refreshPendingReviewsCount,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};
