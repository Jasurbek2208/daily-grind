import { useState } from 'react';
import { LogOut, ChevronRight, Bell, Globe, Beef, Sparkles, Check, Pencil } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { useUserStore } from '@/store/userStore';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useAiKey } from '@/hooks/useAiKey';
import { useNotifications } from '@/hooks/useNotifications';
import { ApiKeyDialog } from '@/components/ai/ApiKeyDialog';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { debounce } from '@/lib/utils';
import { SUPPORTED_LANGUAGES, setLanguage, type LangCode } from '@/lib/i18n';

export function Settings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useUserStore((s) => s.profile)!;
  const updateProfile = useUserStore((s) => s.update);
  const signOut = useAuthStore((s) => s.signOut);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  const [proteinMult, setProteinMult] = useState(profile.settings.proteinMultiplier);
  const [editOpen, setEditOpen] = useState(false);
  const pushToast = useUIStore((s) => s.pushToast);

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
      title={t('settings.title')}
      subtitle={t('settings.subtitle')}
    >
      {/* Profile info */}
      <div className="card p-5 flex items-center gap-4">
        {profile.photoURL ? (
          <img
            src={profile.photoURL}
            alt=""
            className="w-16 h-16 rounded-full object-cover shrink-0"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shrink-0"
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

      {/* Edit profile button */}
      <Button
        variant="outline"
        size="lg"
        fullWidth
        onClick={() => setEditOpen(true)}
        leftIcon={<Pencil size={16} />}
      >
        {t('profile.edit')}
      </Button>

      {/* Body stats */}
      <div className="card p-4">
        <div className="section-label mb-3">{t('settings.sections.body')}</div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="font-display text-2xl">{profile.weight}</div>
            <div className="text-[10px] text-faint">{t('common.kg')}</div>
          </div>
          <div>
            <div className="font-display text-2xl">{profile.height}</div>
            <div className="text-[10px] text-faint">{t('common.cm')}</div>
          </div>
          <div>
            <div className="font-display text-2xl">{profile.age || '—'}</div>
            <div className="text-[10px] text-faint">{t('onboarding.age').toLowerCase()}</div>
          </div>
        </div>
      </div>

      {/* Protein multiplier slider */}
      <div className="card p-4">
        <div className="flex items-start gap-2 mb-1">
          <Beef size={16} className="mt-0.5 shrink-0" style={{ color: '#8b5cf6' }} />
          <div>
            <div className="section-label">{t('settings.sections.protein')}</div>
            <div className="text-xs text-faint mt-0.5">
              {t('settings.sections.proteinHint')}
            </div>
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-4 mb-2">
          <span className="text-sm text-dim font-semibold">{t('settings.protein.multiplier')}</span>
          <span className="font-display text-3xl leading-none" style={{ color: '#8b5cf6' }}>
            {proteinMult.toFixed(1)}
            <span className="text-sm text-faint ml-0.5">{t('settings.protein.unit')}</span>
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
          <span>1.2<br />{t('settings.protein.labels.low')}</span>
          <span className="text-center">2.0<br />{t('settings.protein.labels.mid')}</span>
          <span className="text-right">2.5<br />{t('settings.protein.labels.high')}</span>
        </div>

        <div
          className="mt-3 p-3 rounded-lg flex items-center justify-between text-xs"
          style={{ background: 'var(--dim)' }}
        >
          <span style={{ color: 'var(--text-dim)' }}>{t('settings.protein.dailyTarget')}</span>
          <span>
            <b>{profile.weight}{t('common.kg')}</b> × {proteinMult} ={' '}
            <b style={{ color: '#8b5cf6' }}>
              {Math.round(profile.weight * proteinMult)}{t('common.grams')}
            </b>
          </span>
        </div>
      </div>

      {/* Theme */}
      <div className="card p-4">
        <div className="section-label mb-3">{t('settings.sections.theme')}</div>
        <div className="grid grid-cols-3 gap-2">
          {(['dark', 'light', 'auto'] as const).map((th) => (
            <button
              key={th}
              onClick={() => setTheme(th)}
              className="py-3 rounded-xl text-sm font-bold active:scale-95 transition-transform"
              style={{
                background: theme === th ? 'var(--primary)' : 'var(--dim)',
                color: theme === th ? '#000' : 'var(--text-dim)',
                border: theme === th ? '1.5px solid var(--primary)' : '1.5px solid var(--border)'
              }}
            >
              <div className="text-lg mb-0.5">{th === 'dark' ? '🌙' : th === 'light' ? '☀️' : '🌓'}</div>
              <div className="text-[10px]">{t(`settings.theme.${th}`)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <LanguageSwitcher />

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
          <div className="text-sm font-bold">{t('settings.guide.label')}</div>
          <div className="text-xs text-faint">{t('settings.guide.hint')}</div>
        </div>
        <ChevronRight size={16} className="text-faint shrink-0" />
      </button>

      {/* Notifications */}
      <NotificationsCard />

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
        {t('settings.signOut')}
      </Button>

      <div className="text-center text-xs text-faint pt-1">
        {t('settings.version', { version: '0.1.3' })}
      </div>

      <EditProfileDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        profile={profile}
        onSave={async (updates) => {
          await updateProfile(updates);
          pushToast({ message: t('toast.saved'), type: 'success' });
        }}
      />
    </ScreenContainer>
  );
}

// ─────────────────────────────────────────
// Inline language switcher
// ─────────────────────────────────────────
function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language?.split('-')[0] ?? 'en') as LangCode;

  return (
    <div className="card p-4">
      <div className="flex items-start gap-2 mb-3">
        <Globe size={16} className="mt-0.5 shrink-0 text-primary" />
        <div className="flex-1">
          <div className="section-label">{t('settings.sections.language')}</div>
          <div className="text-xs text-faint mt-0.5">
            {t('settings.language_switcher.choose')}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const active = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => setLanguage(lang.code as LangCode)}
              className="py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform relative"
              style={{
                background: active ? 'var(--primary-soft)' : 'var(--dim)',
                border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`
              }}
            >
              <span className="text-2xl leading-none">{lang.flag}</span>
              <span className="text-[11px] font-bold">{lang.native}</span>
              {active && (
                <span className="absolute top-1 right-1">
                  <Check size={12} className="text-primary" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// AI Coach API-key status card
// ─────────────────────────────────────────
function CoachKeyCard() {
  const { t } = useTranslation();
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
          <div className="text-sm font-bold">{t('coach.settings.label')}</div>
          <div className="text-xs text-faint">
            {hasKey ? t('coach.settings.active') : t('coach.settings.inactive')}
          </div>
        </div>
        {hasKey ? (
          <button
            onClick={() => {
              if (confirm(t('coach.settings.remove_confirm'))) {
                setApiKey(null);
                pushToast({ message: t('toast.key_removed'), type: 'info' });
              }
            }}
            className="text-xs font-bold px-3 py-1.5 rounded-lg active:scale-95"
            style={{
              background: 'var(--dim)',
              color: '#ef4444',
              border: '1.5px solid #ef444444'
            }}
          >
            {t('coach.settings.remove')}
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
            {t('coach.settings.configure')}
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
  const { t } = useTranslation();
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
              ? t('settings.notifications.blocked')
              : t('settings.notifications.denied'),
          type: 'error'
        });
        return;
      }
      await updateProfile({
        settings: { ...profile.settings, notifications: true }
      });
      scheduleReminder(reminderTime, '🏋️ Daily Grind');
      pushToast({ message: t('toast.reminder_on'), type: 'success', emoji: '🔔' });
    } else {
      await updateProfile({
        settings: { ...profile.settings, notifications: false }
      });
      cancelReminder();
      pushToast({ message: t('toast.reminder_off'), type: 'info' });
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
          <div className="section-label">{t('settings.sections.notifications')}</div>
          <div className="text-xs text-faint mt-0.5">
            {t('settings.notifications.hint')}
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
              {t('settings.notifications.timeLabel')}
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
            ⚠️ {t('settings.notifications.warning')}
          </div>
        </>
      )}

      {!supported && (
        <div
          className="mt-2 p-3 rounded-lg text-xs"
          style={{ background: '#f59e0b22', color: '#f59e0b' }}
        >
          {t('settings.notifications.unsupported')}
        </div>
      )}

      {permission === 'denied' && (
        <div
          className="mt-2 p-3 rounded-lg text-xs"
          style={{ background: '#ef444422', color: '#ef4444' }}
        >
          {t('settings.notifications.blocked')}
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
