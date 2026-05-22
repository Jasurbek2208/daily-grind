import { cn } from '@/lib/utils';

interface Props {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}

export function Avatar({ src, name, size = 40, className }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className={cn('rounded-full object-cover shrink-0', className)}
        style={{ width: size, height: size }}
        referrerPolicy="no-referrer"
      />
    );
  }

  // Fallback: initial with color hash
  const colors = ['#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#0ea5e9', '#ec4899'];
  const idx = name.charCodeAt(0) % colors.length;
  const bg = colors[idx]!;

  return (
    <div
      className={cn('rounded-full flex items-center justify-center font-bold shrink-0', className)}
      style={{
        width: size,
        height: size,
        background: bg,
        color: '#000',
        fontSize: size * 0.4
      }}
    >
      {name[0]?.toUpperCase() ?? '?'}
    </div>
  );
}
