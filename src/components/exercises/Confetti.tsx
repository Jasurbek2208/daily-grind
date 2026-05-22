import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  id: number;
  angle: number;
  distance: number;
  color: string;
  size: number;
  rotate: number;
  duration: number;
}

const PALETTE = ['#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6'];

interface ConfettiProps {
  count?: number;
  /** Override palette with a single color burst */
  color?: string;
  /** Max distance particles travel (px) */
  spread?: number;
}

export function Confetti({ count = 18, color, spread = 70 }: ConfettiProps) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        angle: Math.random() * Math.PI * 2,
        distance: spread * 0.5 + Math.random() * spread * 0.5,
        color: color ?? PALETTE[Math.floor(Math.random() * PALETTE.length)]!,
        size: 4 + Math.random() * 5,
        rotate: Math.random() * 720 - 360,
        duration: 0.6 + Math.random() * 0.4
      })),
    [count, color, spread]
  );

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{
            x: Math.cos(p.angle) * p.distance,
            y: Math.sin(p.angle) * p.distance + 16, // slight gravity
            opacity: 0,
            scale: 1,
            rotate: p.rotate
          }}
          transition={{ duration: p.duration, ease: 'easeOut' }}
          className="absolute rounded-sm"
          style={{
            width: p.size,
            height: p.size * (Math.random() > 0.5 ? 0.5 : 1), // mix dots and bars
            background: p.color
          }}
        />
      ))}
    </div>
  );
}
