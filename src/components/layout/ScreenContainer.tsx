import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  /** Right-side action element (button, icon) */
  action?: ReactNode;
  className?: string;
}

export function ScreenContainer({ children, title, subtitle, action, className }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={cn('space-y-4', className)}
    >
      {(title || action) && (
        <div className="flex items-start justify-between mb-1">
          <div className="min-w-0">
            {title && (
              <h1 className="font-display text-3xl tracking-wider leading-none">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs text-faint mt-1.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </motion.div>
  );
}
