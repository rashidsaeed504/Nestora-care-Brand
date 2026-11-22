import { useState, useEffect, useCallback } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export interface AdminAuthState {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkStatus: () => Promise<boolean>;
}

export function useAdminAuth(): AdminAuthState {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async (): Promise<boolean> => {
    try {
      const { data: adminData, error: adminErr } = await (
        supabase.rpc as unknown as (
          name: string
        ) => Promise<{ data: boolean | null; error: { message: string } | null }>
      )('is_admin');

      if (adminErr) {
        console.warn('[AdminAuth] is_admin check failed:', adminErr.message);
        setIsAdmin(false);
        return false;
      }

      const isUserAdmin = Boolean(adminData);
      setIsAdmin(isUserAdmin);
      return isUserAdmin;
    } catch (err) {
      console.warn('[AdminAuth] Exception checking admin status:', err);
      setIsAdmin(false);
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;

        setSession(data.session);
        setUser(data.session?.user || null);

        if (data.session?.user) {
          await checkStatus();
        } else {
          setIsAdmin(false);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Auth initialization failed');
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user || null);

      if (newSession?.user) {
        await checkStatus();
      } else {
        setIsAdmin(false);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [checkStatus]);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          const code = ((signInError as { code?: string }).code || '').toLowerCase();
          const rawMsg = (signInError.message || '').toLowerCase();
          const isEmailProviderDisabled =
            code === 'email_provider_disabled' ||
            rawMsg.includes('email_provider_disabled') ||
            rawMsg.includes('email provider is disabled') ||
            rawMsg.includes('email logins are disabled') ||
            rawMsg.includes('email signups are disabled');

          const displayError = isEmailProviderDisabled
            ? 'Email sign-in is turned off in Supabase settings'
            : signInError.message;

          setError(displayError);
          return { success: false, error: displayError };
        }

        setSession(data.session);
        setUser(data.user);

        // Verify admin role via is_admin() RPC
        const hasAdminRole = await checkStatus();
        if (!hasAdminRole) {
          await supabase.auth.signOut();
          setUser(null);
          setSession(null);
          setIsAdmin(false);
          const msg = 'This account is not an admin';
          setError(msg);
          return { success: false, error: msg };
        }

        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Login failed';
        setError(msg);
        return { success: false, error: msg };
      } finally {
        setIsLoading(false);
      }
    },
    [checkStatus]
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setIsAdmin(false);
    } catch (err) {
      console.warn('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    user,
    session,
    isAdmin,
    isLoading,
    error,
    login,
    logout,
    checkStatus,
  };
}
