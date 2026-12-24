import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft, AlertCircle } from 'lucide-react';
import { brand } from '@/config/brand';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAdminAuth } from '@/admin/lib/useAdminAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function mapAuthError(err?: string | null): string {
  if (!err) return 'Authentication failed. Please check credentials.';
  const lower = err.toLowerCase();
  if (
    lower.includes('email_provider_disabled') ||
    lower.includes('email provider is disabled') ||
    lower.includes('email logins are disabled') ||
    lower.includes('email signups are disabled')
  ) {
    return 'Email sign-in is turned off in Supabase settings';
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Invalid email or password. Please check your admin credentials and try again.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('abort')) {
    if (!isSupabaseConfigured) {
      return 'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are missing in this deployment. Add them in Netlify → Environment variables and trigger a fresh deploy.';
    }
    return 'Could not reach the authentication server. Please check your internet connection, VPN/ad-blocker, or Supabase project status.';
  }
  return err;
}

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    logout,
    user,
    isAdmin,
    isLoading: authLoading,
    error: authError,
  } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/admin';

  // If a user is already signed in when visiting /admin/login:
  // - If admin, redirect to admin destination
  // - If verified non-admin (with no RPC/network error), sign out and show message
  useEffect(() => {
    if (authLoading || isLoading) return;

    if (user) {
      if (isAdmin) {
        navigate(from, { replace: true });
      } else if (authError) {
        setError(mapAuthError(authError));
      } else {
        void logout();
        setError('This account is not an admin');
      }
    }
  }, [user, isAdmin, authLoading, authError, isLoading, navigate, from, logout]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your admin email and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await login(email, password);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(mapAuthError(result.error));
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <div className="mb-6">
          <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>Back to Storefront</span>
          </Button>
        </div>

        {/* Card */}
        <div className="rounded-4xl bg-sand p-8 text-cocoa md:p-10">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-forest text-cream">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-cocoa sm:text-3xl">
              Admin Portal
            </h1>
            <p className="mt-1 text-xs text-cocoa/75">Secure administration for {brand.name}</p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Supabase is not configured in this build. Add <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> in Netlify Environment Variables, then redeploy.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@nestora.pk"
              startIcon={<Mail className="h-4 w-4" />}
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              startIcon={<Lock className="h-4 w-4" />}
              required
            />

            <div className="pt-2">
              <Button variant="primary" size="lg" fullWidth type="submit" disabled={isLoading}>
                <span>{isLoading ? 'Verifying Authorization...' : 'Sign In to Portal'}</span>
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-cocoa/60">
            Admin access is governed strictly by the database `admins` table.
          </p>
        </div>
      </div>
    </div>
  );
};
