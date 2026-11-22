import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Truck } from 'lucide-react';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isValidPakistaniPhone } from '@/lib/format';

export const TrackOrder: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setError('Please provide your 11-digit phone number.');
      return;
    }
    if (!isValidPakistaniPhone(phone)) {
      setError(copy.errors.invalidPhone);
      return;
    }
    setError('');
    setSearched(true);
  };

  return (
    <div className="bg-cream py-10 md:py-16">
      <div className="mx-auto max-w-xl px-4 md:px-8">
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>{copy.common.backToHome}</span>
            </Button>
          </Link>
        </div>

        <div className="rounded-4xl bg-sand p-6 md:p-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-peach-light text-forest">
            <Truck className="h-7 w-7" />
          </div>

          <h1 className="font-heading text-2xl font-bold text-cocoa sm:text-3xl">
            {copy.trackOrder.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-cocoa/80">
            {copy.trackOrder.description}
          </p>

          <form onSubmit={handleTrack} className="mt-8 space-y-4">
            <Input
              label={copy.trackOrder.phoneLabel}
              placeholder={copy.trackOrder.phonePlaceholder}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError('');
              }}
              error={error}
              hint="11 digits starting with 03 (e.g. 03001234567)"
              required
            />

            <Input
              label={copy.trackOrder.orderNumberLabel}
              placeholder={copy.trackOrder.orderNumberPlaceholder}
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              hint="Optional if you are searching by phone"
            />

            <div className="pt-2">
              <Button variant="primary" size="lg" fullWidth type="submit">
                <Search className="h-4 w-4" />
                <span>{copy.trackOrder.trackButton}</span>
              </Button>
            </div>
          </form>

          {searched && (
            <div className="mt-6 rounded-3xl bg-peach-light p-4 text-center text-xs text-cocoa">
              <p className="font-bold">Live database connection activates in Phase 2 &amp; 3.</p>
              <p className="mt-1 text-cocoa/75">
                Our team is currently verifying phone {phone}. Same-day Lahore delivery is active!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
