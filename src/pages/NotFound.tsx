import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="bg-cream py-20 text-center md:py-32">
      <div className="mx-auto max-w-md px-4">
        <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-peach-light font-heading text-3xl font-bold text-forest">
          404
        </div>
        <h1 className="font-heading text-3xl font-bold text-cocoa sm:text-4xl">Page Not Found</h1>
        <p className="mt-3 text-sm text-cocoa/80">
          The page you requested could not be found or has been moved.
        </p>
        <div className="mt-8">
          <Link to="/">
            <Button variant="primary" size="lg">
              <Home className="h-4 w-4" />
              <span>{copy.common.backToHome}</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
