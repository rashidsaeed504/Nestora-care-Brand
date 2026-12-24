import { useState, useEffect, useCallback, useRef } from 'react';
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

interface AdminCheckResult {
  isAdmin: boolean;
  error?: string;
}

export function useAdminAuth(): AdminAuthState {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Prevents onAuthStateChange from racing with an active login() call
  const loginInFlightRef = useRef<boolean>(false);

  const verifyAdminRole = useCallback(async (): Promise<AdminCheckResult> => {
    try {
      const { data: adminData, error: adminErr } = await supabase.rpc('is_admin');

      if (adminErr) {
        console.warn('[AdminAuth] is_admin check failed:', adminErr.message);
        setIsAdmin(false);
        return {
          isAdmin: false,
          error: adminErr.message || 'Could not verify admin privileges. Please try again.',
        };
      }

      const isUserAdmin = Boolean(adminData);
      setIsAdmin(isUserAdmin);
      return { isAdmin: isUserAdmin };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not verify admin privileges. Please try again.';
      console.warn('[AdminAuth] Exception checking admin status:', err);
      setIsAdmin(false);
      return { isAdmin: false, error: msg };
    }
  }, []);

  const checkStatus = useCallback(async (): Promise<boolean> => {
    const result = await verifyAdminRole();
    return result.isAdmin;
  }, [verifyAdminRole]);

  useEffect(() => {
    let mounted = true;
    let checkSeq = 0;

    async function syncSession(nextSession: Session | null) {
      const seq = ++checkSeq;
      if (!mounted) return;

      if (!nextSession?.user) {
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setSession(nextSession);

      const result = await verifyAdminRole();
      if (!mounted || seq !== checkSeq) return;

      setUser(nextSession.user);
      setIsAdmin(result.isAdmin);
      if (result.error) {
        setError(result.error);
      }
      setIsLoading(false);
    }

    async function initAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        await syncSession(data.session);
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Auth initialization failed');
          setIsLoading(false);
        }
      }
    }

    void initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      // While login() is running, let login() own the is_admin check and state updates
      if (loginInFlightRef.current) return;

      // Defer Supabase RPC calls outside onAuthStateChange to avoid Supabase v2
      // Web Lock deadlocks during signInWithPassword / token refresh.
      setTimeout(() => {
        if (!mounted || loginInFlightRef.current) return;
        void syncSession(newSession);
      }, 0);
    });

    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [verifyAdminRole]);

  const login = useCallback(
    async (email: string, password: string) => {
      loginInFlightRef.current = true;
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

        // Verify admin role via is_admin() RPC before publishing user state
        const check = await verifyAdminRole();
        if (check.error) {
          const msg = `Signed in, but could not verify admin role: ${check.error}`;
          setError(msg);
          return { success: false, error: msg };
        }

        if (!check.isAdmin) {
          await supabase.auth.signOut();
          setUser(null);
          setSession(null);
          setIsAdmin(false);
          const msg = 'This account is not an admin';
          setError(msg);
          return { success: false, error: msg };
        }

        setSession(data.session);
        setUser(data.user);
        setIsAdmin(true);
        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Login failed';
        setError(msg);
        return { success: false, error: msg };
      } finally {
        loginInFlightRef.current = false;
        setIsLoading(false);
      }
    },
    [verifyAdminRole]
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
