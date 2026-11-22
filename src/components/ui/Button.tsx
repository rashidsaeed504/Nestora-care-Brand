import React from 'react';
import { Link } from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'sand';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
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
      className = '',
      disabled,
      to,
      href,
      target,
      rel,
      ...props
    },
    ref
  ) => {
    // Strictly adheres to Hard Rules: Pill shape, NO borders, NO gradients, NO static shadows.
    const baseClasses =
      'inline-flex items-center justify-center font-bold font-body transition-transform duration-150 rounded-pill focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none';

    const variantClasses: Record<ButtonVariant, string> = {
      primary: 'bg-forest text-cream hover:bg-forest/90',
      secondary: 'bg-peach text-cocoa hover:bg-peach/85',
      ghost: 'bg-transparent text-cocoa hover:bg-sand/60',
      sand: 'bg-sand text-cocoa hover:bg-peach-light',
    };

    const sizeClasses: Record<ButtonSize, string> = {
      sm: 'text-xs px-4 py-2 gap-1.5',
      md: 'text-sm px-6 py-3 gap-2',
      lg: 'text-base px-8 py-4 gap-2.5',
    };

    const widthClass = fullWidth ? 'w-full' : '';
    const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`;

    const content = (
      <>
        {icon && <span className="inline-flex shrink-0">{icon}</span>}
        <span>{children}</span>
      </>
    );

    if (to) {
      return (
        <Link to={to} className={combinedClasses}>
          {content}
        </Link>
      );
    }

    if (href) {
      return (
        <a href={href} target={target} rel={rel} className={combinedClasses}>
          {content}
        </a>
      );
    }

    return (
      <button ref={ref} disabled={disabled} className={combinedClasses} {...props}>
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';
