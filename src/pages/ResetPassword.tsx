import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { brand } from '@/config/brand';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { updatePassword } = useCustomerAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await updatePassword(password);

    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/account', { replace: true });
      }, 2500);
    } else {
      setError(result.error || 'Failed to update password. Your reset link may have expired.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Set New Password"
        description={`Set a new password for your ${brand.name} account.`}
        canonicalUrl="/reset-password"
      />

      <div className="flex min-h-[75vh] items-center justify-center bg-cream px-4 py-12 md:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-4xl bg-sand p-8 text-cocoa md:p-10">
            <div className="mb-8 text-center">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-cocoa sm:text-3xl">
                Set New Password
              </h1>
              <p className="mt-1 text-xs text-cocoa/75">
                Choose a strong new password (minimum 8 characters)
              </p>
            </div>

            {isSuccess ? (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-sage-light text-forest">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-lg font-bold text-cocoa">Password Updated!</h2>
                  <p className="text-xs leading-relaxed text-cocoa/80">
                    Your password has been changed successfully. Redirecting you to your account...
                  </p>
                </div>
                <Button to="/account" variant="primary" size="lg" fullWidth>
                  <span>Go to My Account</span>
                </Button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-3.5 text-xs font-semibold text-[#721C24]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="New Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    startIcon={<Lock className="h-4 w-4" />}
                    required
                  />

                  <Input
                    label="Confirm New Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    startIcon={<Lock className="h-4 w-4" />}
                    required
                  />

                  <div className="pt-2">
                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      type="submit"
                      disabled={isSubmitting}
                    >
                      <span>{isSubmitting ? 'Updating Password...' : 'Save New Password'}</span>
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
