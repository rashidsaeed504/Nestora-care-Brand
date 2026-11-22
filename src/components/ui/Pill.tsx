import React from 'react';

export type PillVariant = 'sage' | 'peach' | 'sand' | 'forest' | 'cream';
export type PillSize = 'xs' | 'sm' | 'md';

export interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: PillVariant;
  size?: PillSize;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const Pill: React.FC<PillProps> = ({
  variant = 'sage',
  size = 'sm',
  children,
  icon,
  className = '',
  ...props
}) => {
  // Hard rules: Pill shape, NO borders, NO gradients, NO shadows.
  const baseClasses =
    'inline-flex items-center justify-center font-semibold font-body rounded-pill tracking-normal select-none';

  const variantClasses: Record<PillVariant, string> = {
    sage: 'bg-sage-light text-cocoa',
    peach: 'bg-peach-light text-cocoa',
    sand: 'bg-sand text-cocoa',
    forest: 'bg-forest text-cream',
    cream: 'bg-cream text-cocoa',
  };

  const sizeClasses: Record<PillSize, string> = {
    xs: 'text-[11px] px-2.5 py-0.5 gap-1',
    sm: 'text-xs px-3.5 py-1 gap-1.5',
    md: 'text-sm px-4 py-1.5 gap-2',
  };

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
