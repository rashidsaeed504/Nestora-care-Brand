import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { formatPKR } from '@/lib/format';
import { copy } from '@/config/copy';
import { Button } from '@/components/ui/Button';

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeItem, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-cocoa/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Floating drawer layer */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-cream p-6 shadow-floating">
        {/* Header */}
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-forest" />
            <h2 className="font-heading text-xl font-bold text-cocoa">{copy.cart.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Item List / Empty State */}
        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-peach-light text-cocoa">
                <ShoppingBag className="h-10 w-10 text-forest" />
              </div>
              <h3 className="font-heading text-lg font-bold text-cocoa">{copy.cart.emptyTitle}</h3>
              <p className="mt-2 max-w-xs text-sm text-cocoa/70">{copy.cart.emptySubtext}</p>
              <div className="mt-6">
                <Button variant="primary" size="md" onClick={onClose}>
                  {copy.common.shopNow}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-3xl bg-sand/60 p-3.5 transition-colors"
                >
                  {/* Thumbnail inside arch mask */}
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sage-light">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <ShoppingBag className="h-6 w-6 text-cocoa/40" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-heading text-xs font-bold leading-tight text-cocoa">
                      {item.name}
                    </h4>
                    <p className="mt-1 font-heading text-sm font-bold text-forest">
                      {formatPKR(item.price)}
                    </p>

                    {/* Quantity controls */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="inline-flex items-center rounded-pill bg-cream px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-cocoa hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="mx-2 text-xs font-bold text-cocoa">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-cocoa hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest disabled:opacity-30"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name} from basket`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-cocoa/60 transition-colors hover:text-[#B33A3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Subtotal and Checkout Button */}
        {items.length > 0 && (
          <div className="space-y-4 rounded-3xl bg-sand p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-cocoa/85">{copy.cart.subtotal}</span>
              <span className="font-heading text-lg font-bold text-forest">
                {formatPKR(subtotal)}
              </span>
            </div>

            <p className="text-center text-[11px] text-cocoa/80">
              Delivery fee calculated at checkout • Same-day Lahore delivery
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <Link
                to="/checkout"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-pill bg-forest px-6 py-3.5 text-sm font-bold text-cream transition-transform hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest active:scale-[0.98]"
              >
                <span>{copy.cart.checkoutButton}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="flex w-full items-center justify-center rounded-pill bg-cream py-2.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              >
                <span>View Full Basket</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
