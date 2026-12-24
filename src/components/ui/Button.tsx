import React from 'react';
import { Link } from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'sand' | 'ghost' | 'sage' | 'dark' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  loading?: boolean;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      children,
      icon,
      leadingIcon,
      trailingIcon,
      loading = false,
      className = '',
      disabled,
      to,
      href,
      target,
      rel,
      type = 'button',
      ...props
    },
    ref
  ) => {
    // Strictly adheres to Hard Rules: Pill shape, NO borders, NO gradients, NO static shadows.
    // Flex container guarantees icons and labels stay side-by-side horizontally across small viewports.
    const baseClasses =
      'inline-flex items-center justify-center gap-2 text-center leading-tight font-bold font-body transition-transform duration-150 rounded-pill focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none [&>svg]:shrink-0';

    const variantClasses: Record<ButtonVariant, string> = {
      primary: 'bg-forest text-cream hover:bg-forest/90',
      secondary: 'bg-peach text-cocoa hover:bg-peach/85',
      soft: 'bg-sand text-cocoa hover:bg-peach-light',
      sand: 'bg-sand text-cocoa hover:bg-peach-light',
      ghost: 'bg-transparent text-cocoa hover:bg-sand/60',
      sage: 'bg-sage-light text-forest hover:bg-peach-light',
      dark: 'bg-cocoa text-cream hover:bg-cocoa/90',
      danger: 'bg-[#B33A3A] text-cream hover:bg-[#8B232D]',
    };

    const sizeClasses: Record<ButtonSize, string> = {
      sm: 'text-xs min-h-11 px-4 py-2 gap-1.5 [&>svg]:size-4',
      md: 'text-sm min-h-11 px-6 py-2.5 gap-2 [&>svg]:size-5',
      lg: 'text-base min-h-12 px-8 py-3.5 gap-2.5 [&>svg]:size-5',
    };

    const widthClass = fullWidth ? 'w-full' : '';
    const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`.trim();

    const effectiveLeadingIcon = leadingIcon || icon;

    const content = (
      <>
        {loading ? (
          <svg
            className="animate-spin shrink-0 size-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          effectiveLeadingIcon
        )}
        {typeof children === 'string' || typeof children === 'number' ? (
          <span className="min-w-0 break-words leading-tight">{children}</span>
        ) : (
          children
        )}
        {!loading && trailingIcon}
      </>
    );

    if (to) {
      return (
        <Link
          to={to}
          className={combinedClasses}
          aria-busy={loading || undefined}
          {...(props as unknown as Record<string, unknown>)}
        >
          {content}
        </Link>
      );
    }

    if (href) {
      return (
        <a
          href={href}
          target={target}
          rel={rel}
          className={combinedClasses}
          aria-busy={loading || undefined}
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={combinedClasses}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';
