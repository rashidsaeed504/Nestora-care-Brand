import React, { useState } from 'react';
import { Mail, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { brand } from '@/config/brand';
import { useCustomerAuth } from '@/hooks/useCustomerAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SEOHead } from '@/components/seo/SEOHead';

export const ForgotPassword: React.FC = () => {
  const { resetPasswordForEmail } = useCustomerAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your email address.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await resetPasswordForEmail(email);

    if (result.success) {
      setIsSent(true);
    } else {
      setError(result.error || 'Unable to send reset email. Please try again.');
    }
    setIsSubmitting(false);
  };

  return (
    <>
      <SEOHead
        title="Reset Password"
        description={`Request a password reset link for your ${brand.name} account.`}
        canonicalUrl="/forgot-password"
      />

      <div className="flex min-h-[75vh] items-center justify-center bg-cream px-4 py-12 md:py-16">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <Button to="/login" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
              <span>Back to Sign In</span>
            </Button>
          </div>

          <div className="rounded-4xl bg-sand p-8 text-cocoa md:p-10">
            <div className="mb-8 text-center">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-cocoa sm:text-3xl">
                Reset Password
              </h1>
              <p className="mt-1 text-xs text-cocoa/75">
                We'll email you instructions to reset your password
              </p>
            </div>

            {isSent ? (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-sage-light text-forest">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-lg font-bold text-cocoa">Check your email</h2>
                  <p className="text-xs leading-relaxed text-cocoa/80">
                    If an account exists for <strong className="text-cocoa">{email}</strong>, we have
                    sent a password reset link. Please check your inbox and spam folder.
                  </p>
                </div>
                <Button to="/login" variant="primary" size="lg" fullWidth>
                  <span>Return to Sign In</span>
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
                    label="Account Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    startIcon={<Mail className="h-4 w-4" />}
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
                      <span>{isSubmitting ? 'Sending Link...' : 'Send Reset Link'}</span>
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
