import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Home,
  CalendarDays,
  TrendingUp,
  Apple,
  Users,
  type LucideIcon
} from 'lucide-react';

interface NavItem {
  to: string;
  labelKey: string;
  Icon: LucideIcon;
  end?: boolean;
}

const ITEMS: NavItem[] = [
  { to: '/',          labelKey: 'nav.today',     Icon: Home,         end: true },
  { to: '/history',   labelKey: 'nav.history',   Icon: CalendarDays },
  { to: '/stats',     labelKey: 'nav.stats',     Icon: TrendingUp },
  { to: '/nutrition', labelKey: 'nav.nutrition', Icon: Apple },
  { to: '/friends',   labelKey: 'nav.friends',   Icon: Users }
];

export function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 pb-safe"
      style={{
        background: 'var(--card)',
        borderTop: '1.5px solid var(--border)'
      }}
    >
      <div className="max-w-md mx-auto flex px-1 pt-1.5 pb-1">
        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="flex-1 relative">
            {({ isActive }) => (
              <div className="flex flex-col items-center gap-0.5 py-2 px-1 relative">
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-x-3 top-0 h-[3px] rounded-full"
                    style={{ background: 'var(--primary)' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                <item.Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--text-faint)',
                    transition: 'color 0.2s'
                  }}
                />
                <span
                  className="text-[10px] font-bold tracking-wide"
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--text-faint)',
                    transition: 'color 0.2s'
                  }}
                >
                  {t(item.labelKey)}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
