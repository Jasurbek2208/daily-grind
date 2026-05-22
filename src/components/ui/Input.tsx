import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightAddon, className, ...rest }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-dim">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div
              className="absolute left-3 pointer-events-none"
              style={{ color: 'var(--text-faint)' }}
            >
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              'input-base h-11',
              leftIcon && 'pl-10',
              rightAddon && 'pr-14',
              error && '!border-red-500',
              className
            )}
            {...rest}
          />
          {rightAddon && (
            <div
              className="absolute right-3 text-sm font-medium"
              style={{ color: 'var(--text-faint)' }}
            >
              {rightAddon}
            </div>
          )}
        </div>
        {(error || hint) && (
          <div
            className="text-xs"
            style={{ color: error ? '#ef4444' : 'var(--text-faint)' }}
          >
            {error || hint}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
