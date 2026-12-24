import React from 'react';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, hint, startIcon, endIcon, id, className = '', required, disabled, ...props },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block font-heading text-sm font-semibold text-cocoa"
          >
            {label}
            {required && <span className="ml-1 text-cocoa/60">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {startIcon && (
            <span className="pointer-events-none absolute left-4 flex text-cocoa/50">
              {startIcon}
            </span>
          )}

          {/* Hard rule: solid cream surface on sand cards, NO border, rounded-2xl, generous padding. Focus-visible outline with offset */}
          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            required={required}
            className={`w-full rounded-2xl bg-cream px-4 py-3.5 text-sm font-medium text-cocoa transition-colors placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50 ${
              startIcon ? 'pl-11' : ''
            } ${endIcon ? 'pr-11' : ''} ${className}`}
            {...props}
          />

          {endIcon && (
            <span className="pointer-events-none absolute right-4 flex text-cocoa/50">
              {endIcon}
            </span>
          )}
        </div>

        {/* Errors: Readable warm red text with icon, NOT a red border */}
        {error ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#B33A3A]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-cocoa/60">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
