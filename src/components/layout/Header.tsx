import { Link } from 'react-router-dom';
import { Settings, Wifi, WifiOff, RefreshCw, Cloud, CloudOff } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useUIStore } from '@/store/uiStore';

interface Props {
  /** True if any pending Firestore writes are in flight */
  pendingWrites?: boolean;
}

export function Header({ pendingWrites }: Props) {
  const profile = useUserStore((s) => s.profile);
  const online = useUIStore((s) => s.online);

  return (
    <header
      className="sticky top-0 z-40 pt-safe"
      style={{
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border-soft)'
      }}
    >
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <div className="font-display text-2xl tracking-wider leading-none">
            DAILY <span className="text-primary">GRIND</span>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <StatusIndicator online={online} pending={pendingWrites} />

          {/* Settings cog */}
          <Link
            to="/settings"
            className="flex items-center justify-center w-9 h-9 rounded-full active:scale-90 transition-transform"
            style={{ background: 'var(--card-elev)' }}
            aria-label="Sozlamalar"
          >
            <Settings size={16} className="text-dim" />
          </Link>

          {/* Avatar → Profile */}
          <Link
            to="/profile"
            className="flex items-center justify-center w-9 h-9 rounded-full active:scale-90 transition-transform overflow-hidden"
            style={{ background: 'var(--card-elev)' }}
            aria-label="Profil"
          >
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt=""
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span
                className="font-bold text-sm"
                style={{ color: 'var(--text-dim)' }}
              >
                {profile?.displayName?.[0]?.toUpperCase() ?? '?'}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

function StatusIndicator({ online, pending }: { online: boolean; pending?: boolean }) {
  if (pending) {
    return (
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold"
        style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
      >
        <RefreshCw size={10} className="animate-spin" />
        Sinx
      </div>
    );
  }

  if (!online) {
    return (
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold"
        style={{ background: '#f59e0b22', color: '#f59e0b' }}
      >
        <CloudOff size={10} />
        Offline
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-center w-7 h-7 rounded-full"
      style={{ color: 'var(--text-faint)' }}
      title="Online"
    >
      <Cloud size={14} />
    </div>
  );
}
