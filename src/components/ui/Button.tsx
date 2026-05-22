import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading,
      leftIcon,
      rightIcon,
      fullWidth,
      className,
      children,
      disabled,
      ...rest
    },
    ref
  ) => {
    const variants: Record<Variant, string> = {
      primary: '',
      secondary: '',
      ghost: '',
      danger: '',
      outline: ''
    };

    const variantStyle: Record<Variant, React.CSSProperties> = {
      primary: { background: 'var(--primary)', color: '#000' },
      secondary: {
        background: 'var(--dim)',
        color: 'var(--text)',
        border: '1.5px solid var(--border)'
      },
      ghost: { background: 'transparent', color: 'var(--text-dim)' },
      danger: { background: '#ef4444', color: '#fff' },
      outline: {
        background: 'transparent',
        color: 'var(--primary)',
        border: '1.5px solid var(--primary)'
      }
    };

    const sizes: Record<Size, string> = {
      sm: 'h-9 px-3 text-sm rounded-lg',
      md: 'h-11 px-5 text-sm rounded-xl',
      lg: 'h-14 px-6 text-base rounded-2xl'
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-bold transition-all',
          'active:scale-[0.96] disabled:opacity-50 disabled:cursor-not-allowed',
          'whitespace-nowrap select-none',
          sizes[size],
          variants[variant],
          fullWidth && 'w-full',
          className
        )}
        style={variantStyle[variant]}
        {...rest}
      >
        {loading ? (
          <Spinner size="sm" className="!text-current" />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
