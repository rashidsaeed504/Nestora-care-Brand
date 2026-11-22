import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'sand';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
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

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
        {...props}
      >
        {icon && <span className="inline-flex shrink-0">{icon}</span>}
        <span>{children}</span>
      </button>
    );
  }
);

Button.displayName = 'Button';
