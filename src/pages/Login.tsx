import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowLeft, UserPlus } from 'lucide-react';
import { brand } from '@/config/brand';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signIn, isLoading: authLoading } = useCustomerAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Read destination from state or query params (e.g. from /checkout)
  const queryParams = new URLSearchParams(location.search);
  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ||
    queryParams.get('from') ||
    '/account';

  useEffect(() => {
    if (!authLoading && user) {
      navigate(from, { replace: true });
    }
  }, [user, authLoading, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your email and password.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await signIn(email, password);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Authentication failed. Please check your credentials.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Sign In"
        description={`Sign in to your ${brand.name} account to track orders and manage your profile.`}
        canonicalUrl="/login"
      />

      <div className="flex min-h-[75vh] items-center justify-center bg-cream px-4 py-12 md:py-16">
        <div className="w-full max-w-md">
          {/* Back button */}
          <div className="mb-6">
            <Button to="/" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
              <span>Back to Storefront</span>
            </Button>
          </div>

          {/* Form Card */}
          <div className="rounded-4xl bg-sand p-8 text-cocoa md:p-10">
            <div className="mb-8 text-center">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-cocoa sm:text-3xl">
                Sign In
              </h1>
              <p className="mt-1 text-xs text-cocoa/75">
                Welcome back to {brand.name}
              </p>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                startIcon={<Mail className="h-4 w-4" />}
                required
              />

              <div className="space-y-1">
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  startIcon={<Lock className="h-4 w-4" />}
                  required
                />
                <div className="flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="inline-flex min-h-[40px] items-center px-1 text-xs font-semibold text-forest transition-colors hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
                </Button>
              </div>
            </form>

            <div className="mt-8 pt-6 text-center border-none bg-cream/50 rounded-2xl p-4">
              <p className="text-xs text-cocoa/80">
                New to {brand.name}?
              </p>
              <div className="mt-2">
                <Button
                  to={`/signup${from !== '/account' ? `?from=${encodeURIComponent(from)}` : ''}`}
                  variant="secondary"
                  size="sm"
                  fullWidth
                  icon={<UserPlus className="h-4 w-4" />}
                >
                  <span>Create an Account</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
