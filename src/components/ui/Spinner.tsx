import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  fullscreen?: boolean;
  label?: string;
  className?: string;
}

export function Spinner({ size = 'md', fullscreen, label, className }: SpinnerProps) {
  const { t } = useTranslation();
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-[3px]',
    lg: 'w-12 h-12 border-4'
  };

  const ring = (
    <div
      className={cn(
        'rounded-full animate-spin',
        sizes[size],
        'border-current border-t-transparent',
        className
      )}
      style={{ color: 'var(--primary)' }}
      role="status"
      aria-label={t('common.loading')}
    />
  );

  if (!fullscreen) return ring;

  return (
    <div className="fixed inset-0 z-50 bg-app flex flex-col items-center justify-center gap-4">
      {ring}
      {label && <div className="text-dim text-sm">{label}</div>}
    </div>
  );
}
