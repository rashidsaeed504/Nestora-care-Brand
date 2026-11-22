import React, { useState, useEffect } from 'react';
import { WifiOff, CheckCircle2 } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowRestored(true);
      const timer = setTimeout(() => setShowRestored(false), 3000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowRestored(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showRestored) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 top-4 z-50 -translate-x-1/2 transform rounded-pill px-5 py-2.5 text-xs font-bold shadow-floating transition-all duration-300 ${
        isOnline ? 'bg-forest text-cream' : 'animate-pulse bg-peach text-cocoa'
      }`}
    >
      <div className="flex items-center gap-2">
        {isOnline ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            <span>Connection restored. Back online.</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-cocoa" />
            <span>You appear to be offline. Nestora will sync when reconnected.</span>
          </>
        )}
      </div>
    </div>
  );
};
