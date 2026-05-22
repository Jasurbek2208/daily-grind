import { useState } from 'react';
import { LogOut, ChevronRight, Bell, Globe, User, Beef, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/userStore';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useAiKey } from '@/hooks/useAiKey';
import { useNotifications } from '@/hooks/useNotifications';
import { ApiKeyDialog } from '@/components/ai/ApiKeyDialog';
import { debounce } from '@/lib/utils';

export function Settings() {
  const navigate = useNavigate();
  const profile = useUserStore((s) => s.profile)!;
  const updateProfile = useUserStore((s) => s.update);
  const signOut = useAuthStore((s) => s.signOut);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  const [proteinMult, setProteinMult] = useState(profile.settings.proteinMultiplier);

  // Debounced server save (don't write on every slider tick)
  const saveMultiplier = debounce(async (value: number) => {
    try {
      await updateProfile({
        settings: { ...profile.settings, proteinMultiplier: value }
      });
    } catch (err) {
      console.error('Failed to save multiplier:', err);
    }
  }, 400);

  function handleMultiplierChange(value: number) {
    setProteinMult(value);
    saveMultiplier(value);
  }

  return (
    <ScreenContainer
      title="Sozlamalar"
      subtitle="Profil va ilova parametrlari"
    >
      {/* Profile */}
      <div className="card p-5 flex items-center gap-4">
        {profile.photoURL ? (
          <img
            src={profile.photoURL}
            alt=""
            className="w-16 h-16 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
            style={{ background: 'var(--primary)', color: '#000' }}
          >
            {profile.displayName[0]?.toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="font-bold text-base truncate">{profile.displayName}</div>
          <div className="text-xs text-faint">@{profile.handle}</div>
          <div className="text-xs text-faint mt-0.5 truncate">{profile.email}</div>
        </div>
      </div>

      {/* Body stats */}
      <div className="card p-4">
        <div className="section-label mb-3">Tana ko'rsatkichlari</div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="font-display text-2xl">{profile.weight}</div>
            <div className="text-[10px] text-faint">kg</div>
          </div>
          <div>
            <div className="font-display text-2xl">{profile.height}</div>
            <div className="text-[10px] text-faint">sm</div>
          </div>
          <div>
            <div className="font-display text-2xl">{profile.age || '—'}</div>
            <div className="text-[10px] text-faint">yosh</div>
          </div>
        </div>
      </div>

      {/* Protein multiplier slider */}
      <div className="card p-4">
        <div className="flex items-start gap-2 mb-1">
          <Beef size={16} className="mt-0.5 shrink-0" style={{ color: '#8b5cf6' }} />
          <div>
            <div className="section-label">Protein maqsad</div>
            <div className="text-xs text-faint mt-0.5">
              Tana og'irligi bo'yicha kunlik protein
            </div>
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-4 mb-2">
          <span className="text-sm text-dim font-semibold">Multiplikator</span>
          <span className="font-display text-3xl leading-none" style={{ color: '#8b5cf6' }}>
            {proteinMult.toFixed(1)}
            <span className="text-sm text-faint ml-0.5">g/kg</span>
          </span>
        </div>

        <input
          type="range"
          min="1.2"
          max="2.5"
          step="0.1"
          value={proteinMult}
          onChange={(e) => handleMultiplierChange(parseFloat(e.target.value))}
          className="dg-slider w-full"
        />

        <div className="flex justify-between text-[10px] text-faint mt-1.5">
          <span>1.2<br />umumiy</span>
          <span className="text-center">2.0<br />mashq</span>
          <span className="text-right">2.5<br />bodybuilding</span>
        </div>

        <div
          className="mt-3 p-3 rounded-lg flex items-center justify-between text-xs"
          style={{ background: 'var(--dim)' }}
        >
          <span style={{ color: 'var(--text-dim)' }}>Kunlik maqsad:</span>
          <span>
            <b>{profile.weight}kg</b> × {proteinMult} ={' '}
            <b style={{ color: '#8b5cf6' }}>
              {Math.round(profile.weight * proteinMult)}g
            </b>
          </span>
        </div>
      </div>

      {/* Theme */}
      <div className="card p-4">
        <div className="section-label mb-3">Mavzu</div>
        <div className="grid grid-cols-3 gap-2">
          {(['dark', 'light', 'auto'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className="py-3 rounded-xl text-sm font-bold active:scale-95 transition-transform"
              style={{
                background: theme === t ? 'var(--primary)' : 'var(--dim)',
                color: theme === t ? '#000' : 'var(--text-dim)',
                border: theme === t ? '1.5px solid var(--primary)' : '1.5px solid var(--border)'
              }}
            >
              <div className="text-lg mb-0.5">{t === 'dark' ? '🌙' : t === 'light' ? '☀️' : '🌓'}</div>
              <div className="text-[10px]">{t === 'dark' ? 'Tun' : t === 'light' ? 'Kun' : 'Auto'}</div>
            </button>
          ))}
        </div>
      </div>

      {/* AI Coach key (status indicator + link) */}
      <CoachKeyCard />

      {/* Help / Guide link */}
      <button
        onClick={() => navigate('/guide')}
        className="card w-full p-4 flex items-center gap-3 active:scale-[0.98] transition-transform"
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'var(--primary-soft)' }}
        >
          📖
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="text-sm font-bold">Qo'llanma</div>
          <div className="text-xs text-faint">Foydalanish, jadval, FAQ</div>
        </div>
        <ChevronRight size={16} className="text-faint shrink-0" />
      </button>

      {/* Notifications */}
      <NotificationsCard />

      {/* Coming soon settings */}
      <div className="card">
        {[
          { Icon: Globe,  label: 'Til',                 step: 'Step 11' },
          { Icon: User,   label: 'Profilni tahrirlash', step: 'Step 11' }
        ].map(({ Icon, label, step }, i) => (
          <div
            key={label}
            className="flex items-center gap-3 px-4 py-3.5"
            style={{
              borderTop: i > 0 ? '1px solid var(--border)' : 'none',
              opacity: 0.6
            }}
          >
            <Icon size={18} className="shrink-0 text-faint" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold">{label}</div>
              <div className="text-[10px] text-faint">{step}</div>
            </div>
            <ChevronRight size={16} className="text-faint" />
          </div>
        ))}
      </div>

      {/* Sign out */}
      <Button
        variant="ghost"
        size="lg"
        fullWidth
        onClick={async () => {
          await signOut();
          navigate('/');
        }}
        leftIcon={<LogOut size={18} />}
      >
        Hisobdan chiqish
      </Button>

      <div className="text-center text-xs text-faint pt-1">
        Daily Grind v0.1.0
      </div>
    </ScreenContainer>
  );
}

// ─────────────────────────────────────────
// AI Coach API-key status card
// ─────────────────────────────────────────
function CoachKeyCard() {
  const navigate = useNavigate();
  const { hasKey, setApiKey } = useAiKey();
  const [dialogOpen, setDialogOpen] = useState(false);
  const pushToast = useUIStore((s) => s.pushToast);

  return (
    <>
      <div
        className="card p-4 flex items-center gap-3"
        style={{
          background: hasKey
            ? 'linear-gradient(135deg, var(--card), rgba(139, 92, 246, 0.08))'
            : 'var(--card)',
          borderColor: hasKey ? '#8b5cf644' : 'var(--border)'
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: hasKey
              ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
              : 'var(--dim)'
          }}
        >
          <Sparkles
            size={18}
            className={hasKey ? 'text-white' : ''}
            style={{ color: hasKey ? undefined : 'var(--text-faint)' }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold">AI Murabbiy</div>
          <div className="text-xs text-faint">
            {hasKey ? 'DeepSeek kaliti faollashgan' : 'Kalit kerak'}
          </div>
        </div>
        {hasKey ? (
          <button
            onClick={() => {
              if (confirm("Kalitni o'chirib tashlaysizmi?")) {
                setApiKey(null);
                pushToast({ message: "Kalit o'chirildi", type: 'info' });
              }
            }}
            className="text-xs font-bold px-3 py-1.5 rounded-lg active:scale-95"
            style={{
              background: 'var(--dim)',
              color: '#ef4444',
              border: '1.5px solid #ef444444'
            }}
          >
            O'chirish
          </button>
        ) : (
          <button
            onClick={() => navigate('/coach')}
            className="text-xs font-bold px-3 py-1.5 rounded-lg active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              color: '#fff'
            }}
          >
            Sozlash
          </button>
        )}
      </div>

      <ApiKeyDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={(k) => setApiKey(k)}
      />
    </>
  );
}

// ─────────────────────────────────────────
// Notifications + reminder time
// ─────────────────────────────────────────
function NotificationsCard() {
  const profile = useUserStore((s) => s.profile)!;
  const updateProfile = useUserStore((s) => s.update);
  const { supported, permission, requestPermission, scheduleReminder, cancelReminder } =
    useNotifications();
  const pushToast = useUIStore((s) => s.pushToast);

  const enabled = profile.settings.notifications;
  const reminderTime = profile.settings.reminderTime ?? '20:00';

  async function handleToggle(next: boolean) {
    if (next) {
      const result = await requestPermission();
      if (result !== 'granted') {
        pushToast({
          message:
            result === 'denied'
              ? "Bildirishnomalar bloklangan. Brauzer sozlamalaridan ruxsat bering."
              : "Ruxsat berilmadi",
          type: 'error'
        });
        return;
      }
      await updateProfile({
        settings: { ...profile.settings, notifications: true }
      });
      scheduleReminder(reminderTime, '🏋️ Daily Grind');
      pushToast({ message: 'Eslatmalar yoqildi', type: 'success', emoji: '🔔' });
    } else {
      await updateProfile({
        settings: { ...profile.settings, notifications: false }
      });
      cancelReminder();
      pushToast({ message: "Eslatmalar o'chirildi", type: 'info' });
    }
  }

  async function handleTimeChange(value: string) {
    await updateProfile({
      settings: { ...profile.settings, reminderTime: value }
    });
    if (enabled && permission === 'granted') {
      scheduleReminder(value, '🏋️ Daily Grind');
    }
  }

  return (
    <div className="card p-4">
      <div className="flex items-start gap-2 mb-1">
        <Bell size={16} className="mt-0.5 shrink-0 text-primary" />
        <div className="flex-1">
          <div className="section-label">Eslatmalar</div>
          <div className="text-xs text-faint mt-0.5">
            Har kuni belgilangan vaqtda eslatma
          </div>
        </div>
        <Toggle
          checked={enabled && permission === 'granted'}
          disabled={!supported}
          onChange={handleToggle}
        />
      </div>

      {enabled && permission === 'granted' && (
        <>
          <div className="mt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-faint mb-1.5 block">
              Eslatma vaqti
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="input-base h-11 font-display text-2xl tracking-wide"
              style={{ colorScheme: 'dark' }}
            />
          </div>
          <div
            className="mt-3 p-3 rounded-lg text-xs"
            style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}
          >
            ⚠️ Eslatma faqat ilova brauzerda ochiq bo'lganda yoki PWA sifatida
            o'rnatilgan bo'lsa ishlaydi.
          </div>
        </>
      )}

      {!supported && (
        <div
          className="mt-2 p-3 rounded-lg text-xs"
          style={{ background: '#f59e0b22', color: '#f59e0b' }}
        >
          Brauzeringiz bildirishnomalarni qo'llab-quvvatlamaydi
        </div>
      )}

      {permission === 'denied' && (
        <div
          className="mt-2 p-3 rounded-lg text-xs"
          style={{ background: '#ef444422', color: '#ef4444' }}
        >
          Bildirishnomalar bloklangan. Brauzer sozlamalaridan ruxsat bering.
        </div>
      )}
    </div>
  );
}

function Toggle({
  checked,
  disabled,
  onChange
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className="relative w-11 h-6 rounded-full transition-colors shrink-0"
      style={{
        background: checked ? 'var(--primary)' : 'var(--border)',
        opacity: disabled ? 0.4 : 1
      }}
      aria-pressed={checked}
    >
      <div
        className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform"
        style={{
          transform: checked ? 'translateX(22px)' : 'translateX(2px)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
        }}
      />
    </button>
  );
}
