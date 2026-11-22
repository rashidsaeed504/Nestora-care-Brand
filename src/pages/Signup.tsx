import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Mail, Lock, Phone, AlertCircle, ArrowLeft, LogIn } from 'lucide-react';
import { brand } from '@/config/brand';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signUp, isLoading: authLoading } = useCustomerAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    if (!fullName || !email || !password) {
      setError('Please fill in your name, email, and password.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await signUp({
      fullName,
      email,
      password,
      phone: phone || undefined,
      honeypot,
    });

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Registration failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Create Account"
        description={`Create a ${brand.name} account to track deliveries, manage your address, and write verified reviews.`}
        canonicalUrl="/signup"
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
                Create Account
              </h1>
              <p className="mt-1 text-xs text-cocoa/75">
                Join {brand.name} for seamless tracking &amp; care
              </p>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Anti-bot honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_check">Leave this field blank</label>
                <input
                  id="website_check"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <Input
                label="Full Name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                startIcon={<User className="h-4 w-4" />}
                required
              />

              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ayesha@example.com"
                startIcon={<Mail className="h-4 w-4" />}
                required
              />

              <Input
                label="Password (min 8 characters)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                startIcon={<Lock className="h-4 w-4" />}
                required
              />

              <Input
                label="Mobile Phone (Optional)"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
                hint="11-digit Pakistani mobile number"
                startIcon={<Phone className="h-4 w-4" />}
              />

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                </Button>
              </div>
            </form>

            <div className="mt-8 pt-6 text-center border-none bg-cream/50 rounded-2xl p-4">
              <p className="text-xs text-cocoa/80">
                Already have an account?
              </p>
              <div className="mt-2">
                <Button
                  to={`/login${from !== '/account' ? `?from=${encodeURIComponent(from)}` : ''}`}
                  variant="secondary"
                  size="sm"
                  fullWidth
                  icon={<LogIn className="h-4 w-4" />}
                >
                  <span>Sign In</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
