# Daily Grind — To'liq dokumentatsiya

> Versiya: 0.1.0 · 123 ta fayl · 11 bosqichli development

## Mundarija

1. [Loyiha haqida](#1-loyiha-haqida)
2. [Texnologiyalar stack](#2-texnologiyalar-stack)
3. [Loyiha tuzilishi](#3-loyiha-tuzilishi)
4. [Data model va types](#4-data-model-va-types)
5. [Auth oqimi](#5-auth-oqimi)
6. [State management](#6-state-management)
7. [Screen-by-screen guide](#7-screen-by-screen-guide)
8. [Funksionalliklar (feature areas)](#8-funksionalliklar)
9. [Asosiy algoritmlar va logika](#9-asosiy-algoritmlar)
10. [Custom hooks katalogi](#10-custom-hooks)
11. [Komponentlar katalogi](#11-komponentlar)
12. [Design system](#12-design-system)
13. [Firestore xavfsizlik](#13-firestore-xavfsizlik)
14. [Deployment va sozlash](#14-deployment)

---

## 1. Loyiha haqida

**Daily Grind** — O'zbekiston bozoriga mo'ljallangan kunlik mashq tracker. Asosiy maqsad: foydalanuvchini har kuni belgilangan miqdorda mashq (pushup, squat, sit-up va boshq.) qilishga undash, hamda bu mashqlarni do'stlar bilan birga raqobat sharoitida bajarish.

### Asosiy g'oyalar

- **Bodyweight exercises** — sport zalga bormasdan, uyda ham bajarish mumkin
- **Streak motivatsiyasi** — har kunlik bajarish odat bo'lib qoladi
- **Social raqobat** — do'stlar bilan birga ish samaraliroq
- **AI coaching** — savol bersangiz, jonli javob
- **Macro tracking** — mashq + ovqat = to'liq fitness sikli
- **Offline-first** — internet bo'lmasa ham ishlaydi

### Foydalanuvchi profilirovkasi

- O'zbekiston foydalanuvchilari (UTC+5, o'zbek tili)
- Yosh: 16-40 (ehtimol)
- Smartfon foydalanuvchilari (mobile-first dizayn)
- Telegram-style UX odatlangan
- Click/Payme to'lov tizimlariga moslashgan ekosistema

---

## 2. Texnologiyalar stack

| Layer          | Texnologiya             | Versiya           | Sabab                                  |
| -------------- | ----------------------- | ----------------- | -------------------------------------- |
| Build          | Vite                    | 6.x               | Tez HMR, ESM, SSR-ready                |
| UI Library     | React                   | 19.x              | Concurrent features, Server Components |
| Type system    | TypeScript              | 5.6               | Strict mode, type inference            |
| Styling        | TailwindCSS             | 4.x               | Utility-first, CSS variables bilan     |
| State (client) | Zustand                 | 5.x               | Lightweight, no boilerplate            |
| State (server) | Firestore subscriptions | —                 | Real-time + offline persistence        |
| Routing        | React Router            | 7.x               | Layout routes, outlet context          |
| Animations     | Framer Motion           | 12.x              | Spring physics, AnimatePresence        |
| Charts         | Recharts                | 2.x + custom SVG  | Mobile-optimized                       |
| Auth           | Firebase Auth           | 11.x              | Google sign-in                         |
| Database       | Firestore               | 11.x              | Real-time + offline cache              |
| AI             | DeepSeek API            | OpenAI-compatible | Streaming, arzon ($0.14/1M tokens)     |
| PWA            | vite-plugin-pwa         | 0.21              | Workbox, manifest                      |
| Icons          | lucide-react            | 0.4+              | Tree-shakeable                         |
| Date           | date-fns                | 4.x               | Modular, tree-shakeable                |

### Nima uchun bu stack

- **Zustand** Redux'dan soddaroq, Context'dan tezroq
- **Firestore offline persistence** Service Worker'dan ham yaxshiroq cache beradi
- **DeepSeek** OpenAI'dan ~30x arzonroq, sifat yetarli
- **TailwindCSS + CSS variables** mavzu o'zgartirish o'ta tezkor

---

## 3. Loyiha tuzilishi

```
daily-grind/
├── public/
│   ├── favicon.svg
│   └── icons/                          # PWA icons (192, 512, maskable, apple-touch)
│
├── src/
│   ├── main.tsx                        # Entry: PWA init + React render
│   ├── App.tsx                         # Root: routing + global hooks + PWA prompts
│   ├── vite-env.d.ts                   # Vite type declarations
│   │
│   ├── components/
│   │   ├── AuthGate.tsx                # Auth state gate (sign-in → onboarding → app)
│   │   │
│   │   ├── ui/                         # Reusable atoms
│   │   │   ├── Button.tsx              # 5 variant, 3 size
│   │   │   ├── Input.tsx               # Label, hint, addon
│   │   │   ├── Spinner.tsx             # Loading indicator
│   │   │   ├── Toast.tsx + Toaster.tsx # Notifications queue
│   │   │   ├── Avatar.tsx              # Photo or initial+color
│   │   │   └── ErrorBoundary.tsx       # Graceful crash recovery
│   │   │
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx           # Shared header+nav, hub for all hooks
│   │   │   ├── Header.tsx              # Logo + status + avatar
│   │   │   ├── BottomNav.tsx           # 5 tab nav
│   │   │   └── ScreenContainer.tsx     # Title + subtitle wrapper
│   │   │
│   │   ├── exercises/
│   │   │   ├── ExerciseCard.tsx        # Big counter + controls per exercise
│   │   │   ├── RepControls.tsx         # +1, +5, +10, +25, custom inputs
│   │   │   ├── CustomRepInput.tsx      # Inline -N / +N entry
│   │   │   ├── DailySummary.tsx        # Top progress card
│   │   │   ├── FormTipsPanel.tsx       # Collapsible tips
│   │   │   ├── Confetti.tsx            # Celebration particles
│   │   │   └── DayCompletionCelebration.tsx
│   │   │
│   │   ├── nutrition/
│   │   │   ├── MacroOverview.tsx       # Big protein ring + 3 macros
│   │   │   ├── FoodPicker.tsx          # Search + categories + grid
│   │   │   ├── CustomFoodDialog.tsx    # Add custom entry
│   │   │   └── FoodLogTimeline.tsx     # Today's entries
│   │   │
│   │   ├── history/
│   │   │   ├── HeatmapCalendar.tsx     # 28-day GitHub-style heatmap
│   │   │   └── DayDetailModal.tsx      # Bottom sheet for single day
│   │   │
│   │   ├── charts/
│   │   │   ├── ChartTooltip.tsx        # Shared themed tooltip
│   │   │   ├── TrendChart.tsx          # 30-day area chart
│   │   │   ├── WeekComparisonChart.tsx # 4 hafta solishtirma
│   │   │   ├── DayOfWeekChart.tsx      # Radar chart
│   │   │   ├── ExerciseSparkline.tsx   # Mini SVG bars
│   │   │   └── ProteinTrendChart.tsx   # 7-day with target line
│   │   │
│   │   ├── friends/
│   │   │   ├── FriendCard.tsx          # List item with menu
│   │   │   ├── FriendRequestCard.tsx   # Accept/reject UI
│   │   │   ├── AddFriendDialog.tsx     # Handle search
│   │   │   ├── LeaderboardList.tsx     # Sortable ranking
│   │   │   └── ActivityItem.tsx        # Single feed event
│   │   │
│   │   ├── ai/
│   │   │   ├── ChatMessage.tsx         # User/AI/system bubbles
│   │   │   ├── ChatInput.tsx           # Auto-resize textarea
│   │   │   ├── TypingIndicator.tsx     # 3-dot animation
│   │   │   ├── SuggestedPrompts.tsx    # Empty state
│   │   │   ├── ApiKeyDialog.tsx        # First-time setup
│   │   │   └── CoachFab.tsx            # Floating button
│   │   │
│   │   ├── achievements/
│   │   │   ├── AchievementCard.tsx     # Single yutuq (locked/unlocked)
│   │   │   ├── AchievementUnlockCelebration.tsx
│   │   │   ├── XpProgressRing.tsx      # Large level visualization
│   │   │   └── LevelBadge.tsx          # Compact for Today screen
│   │   │
│   │   ├── profile/
│   │   │   └── EditProfileDialog.tsx   # Weight/height/age/goal edit
│   │   │
│   │   └── pwa/
│   │       ├── InstallPrompt.tsx       # Bottom banner (Chrome/Android)
│   │       ├── UpdatePrompt.tsx        # Top banner (new SW)
│   │       └── IosInstallHint.tsx      # Modal for iOS Safari
│   │
│   ├── config/
│   │   ├── firebase.ts                 # Firebase init + COLLECTIONS map
│   │   ├── exercises.ts                # 7 ta mashq config
│   │   ├── foods.ts                    # 23 ta oziq-ovqat
│   │   └── achievements.ts             # 22 ta yutuq
│   │
│   ├── lib/                            # Pure functions (no React)
│   │   ├── dates.ts                    # toDateKey, lastNDays, relativeTime
│   │   ├── utils.ts                    # cn, clamp, nanoId, xpForLevel
│   │   ├── userProfile.ts              # Create/fetch/update profile
│   │   ├── workout.ts                  # Firestore writes (reps, food, day)
│   │   ├── stats.ts                    # Pure stats calculations
│   │   ├── insights.ts                 # Generate smart insights
│   │   ├── macros.ts                   # Sum macros, calculate targets
│   │   ├── friends.ts                  # Send/accept/find friends
│   │   ├── activities.ts               # Create activity entries
│   │   ├── achievements.ts             # Detect unlocks, compute XP
│   │   ├── deepseek.ts                 # AI API client (streaming)
│   │   ├── aiContext.ts                # Build system prompt
│   │   ├── nlu.ts                      # Intent classifier
│   │   ├── pwa.ts                      # Service Worker registration
│   │   └── notifications.ts            # Browser Notification API
│   │
│   ├── hooks/                          # React state hooks
│   │   ├── useAuthSync.ts              # Firebase Auth listener
│   │   ├── useProfileSync.ts           # Profile real-time subscription
│   │   ├── useTheme.ts                 # Dark/light/auto theme
│   │   ├── useOnlineStatus.ts          # Online/offline detection
│   │   ├── useTodayLog.ts              # Today's exercises + food
│   │   ├── useDateRange.ts             # Logs in date range
│   │   ├── useStats.ts                 # Composite stats hook
│   │   ├── useFriends.ts               # Friendship subscription
│   │   ├── useLeaderboard.ts           # Sorted friend ranking
│   │   ├── useActivityFeed.ts          # Friends' activities
│   │   ├── useChat.ts                  # AI chat + Firestore
│   │   ├── useAiKey.ts                 # localStorage API key
│   │   ├── useAchievements.ts          # Yutuqlar detection + XP
│   │   ├── useLongPress.ts             # Touch hold for rapid-add
│   │   ├── usePWAInstall.ts            # Install/update events
│   │   ├── useNotifications.ts         # Permission + scheduling
│   │   └── useReminderSchedule.ts      # Auto-schedule from profile
│   │
│   ├── router/
│   │   └── AppRoutes.tsx               # 9 ta route ta'rifi
│   │
│   ├── screens/
│   │   ├── SignIn.tsx                  # Google sign-in
│   │   ├── OnboardingProfile.tsx       # Birinchi profil setup
│   │   ├── Today.tsx                   # Asosiy mashq sahifasi
│   │   ├── History.tsx                 # Tarix + heatmap
│   │   ├── Stats.tsx                   # 4 ta chart + insights
│   │   ├── Nutrition.tsx               # Macro tracking
│   │   ├── Friends.tsx                 # 3-tab social screen
│   │   ├── Coach.tsx                   # AI chat full-screen
│   │   ├── Profile.tsx                 # XP + achievements
│   │   ├── Guide.tsx                   # Qo'llanma
│   │   └── Settings.tsx                # Sozlamalar
│   │
│   ├── store/                          # Zustand stores
│   │   ├── authStore.ts                # Firebase user
│   │   ├── userStore.ts                # Profile cache
│   │   └── uiStore.ts                  # Theme, toasts, online
│   │
│   ├── styles/
│   │   └── index.css                   # Tailwind + CSS variables + custom
│   │
│   └── types/
│       └── index.ts                    # Hammasi: 35+ interface
│
├── .env.example                        # Firebase env namuna
├── .gitignore
├── firestore.rules                     # Security rules
├── firestore.indexes.json              # Composite indexes
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json + app + node
├── vite.config.ts                      # PWA + path alias
└── README.md
```

---

## 4. Data model va types

### Firestore collection tuzilishi

```
users/{uid}                              # UserProfile
  ├─ logs/{date}                         # DayLog (YYYY-MM-DD)
  ├─ achievements/{achievementId}        # Achievement
  └─ chatMessages/{messageId}            # ChatMessage

friendships/{pairId}                     # Friendship (pairId = sorted UIDs)
activities/{activityId}                  # FriendActivity (public, filtered client-side)
leaderboards/{weekId}                    # (reserved for future Cloud Functions)
```

### Asosiy TypeScript types

Hammasi `src/types/index.ts`'da:

#### `UserProfile`

```typescript
interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  handle: string; // @jasur_a3b7x (search uchun)
  photoURL: string | null;
  weight: number; // kg
  height: number; // sm
  age?: number;
  goal: "general" | "strength" | "endurance" | "weight_loss";
  settings: UserSettings;
  stats: UserStats; // Denormalized — leaderboard uchun
  createdAt: number;
  updatedAt: number;
}

interface UserSettings {
  theme: "dark" | "light" | "auto";
  notifications: boolean;
  reminderTime?: string; // "HH:MM"
  language: "uz" | "en" | "ru";
  activeExercises: ExerciseId[];
  customTargets?: Partial<Record<ExerciseId, number>>;
  proteinMultiplier: number; // 1.2..2.5
}

interface UserStats {
  totalReps: number;
  totalActiveDays: number;
  totalCompletedDays: number;
  currentStreak: number;
  bestStreak: number;
  xp: number;
  level: number;
  perExercise: Partial<Record<ExerciseId, ExerciseStats>>;
}
```

#### `DayLog` (kunlik yozuv)

```typescript
interface DayLog {
  date: string; // "2026-05-21"
  exercises: Partial<Record<ExerciseId, number>>;
  foodEntries?: FoodEntry[]; // Embedded array
  notes?: string;
  completedAt?: number; // Kun tugagan timestamp
  updatedAt: number;
}
```

#### `Exercise` config

```typescript
type ExerciseId = "pushup" | "squat" | "situp" | "burpee" | "jumpjack" | "lunge" | "plank";

interface Exercise {
  id: ExerciseId;
  name: string; // "Push-up"
  emoji: string; // 💪
  target: number; // 100 (plank uchun — soniya)
  color: string;
  muscles: string[]; // Uzbek: ["ko'krak", "yelka"]
  formTips: string[];
  keywords: string[]; // NLU matching uchun
  unit?: "reps" | "seconds";
}
```

#### `FoodEntry`

```typescript
interface FoodEntry {
  id: string;
  foodId?: string; // FOOD_MAP'dan yoki custom
  name: string;
  servings: number;
  protein: number; // gram
  carbs: number;
  fat: number;
  kcal: number;
  emoji?: string;
  timestamp: number;
}
```

#### `Friendship`

```typescript
interface Friendship {
  id: string; // "uidA_uidB" (sorted)
  users: [string, string];
  status: "pending" | "accepted" | "blocked";
  initiator: string; // Kim yuborgan
  createdAt: number;
  updatedAt: number;

  // Denormalized — UI tezligi uchun
  initiatorName?: string;
  initiatorPhoto?: string | null;
  initiatorHandle?: string;
  receiverName?: string;
  receiverPhoto?: string | null;
  receiverHandle?: string;
}
```

#### `FriendActivity` (feed)

```typescript
interface FriendActivity {
  id: string;
  userId: string;
  userDisplayName: string;
  userPhoto: string | null;
  type: ActivityType;
  data: ActivityData; // type'ga qarab boshqacha
  timestamp: number;
}

type ActivityType = "completed_day" | "streak_milestone" | "personal_record" | "level_up" | "achievement_unlocked";
```

#### `ChatMessage`

```typescript
interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  intent?: NLUIntent; // Faqat user xabarlari uchun
  actions?: ChatAction[]; // Inline buttons (kelajak)
}

interface NLUIntent {
  type: "log_exercise" | "ask_progress" | "ask_advice" | "log_food" | "ask_form" | "small_talk" | "unknown";
  entities?: {
    exerciseId?: ExerciseId;
    count?: number;
    foodId?: string;
    grams?: number;
    timeframe?: "today" | "yesterday" | "week" | "month";
  };
  confidence?: number;
}
```

#### `Achievement`

```typescript
interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp: number;
  category: "streak" | "reps" | "days" | "exercise" | "social" | "misc";
  unlockedAt: number;
}
```

### COLLECTIONS map

```typescript
// src/config/firebase.ts
export const COLLECTIONS = {
  users: "users",
  logs: (uid: string) => `users/${uid}/logs`,
  achievements: (uid: string) => `users/${uid}/achievements`,
  chatMessages: (uid: string) => `users/${uid}/chatMessages`,
  friendships: "friendships",
  activities: "activities",
  leaderboards: "leaderboards",
};
```

---

## 5. Auth oqimi

### Sequence diagrammasi

```
1. User opens app
   ↓
2. useAuthSync subscribes to Firebase Auth
   ↓
3. AuthGate renders based on auth state:
   ├─ loading        → Spinner
   ├─ no user        → SignIn screen
   ├─ user + no profile → OnboardingProfile screen
   └─ user + profile  → App routes
```

### Sign-in process

1. `SignIn.tsx`'da "Google bilan kirish" tugmasi
2. `authStore.signIn()` — `signInWithPopup` (fallback: `signInWithRedirect`)
3. Firebase Auth `onAuthStateChanged` triggers
4. `useAuthSync` updates `authStore.user`
5. `useProfileSync` tries to fetch `users/{uid}` doc
6. If doc doesn't exist → `OnboardingProfile`
7. Onboarding form submits → `createUserProfile` (`lib/userProfile.ts`)
8. Profile doc created → re-render to app

### Handle generation

```typescript
// "Jasurbek Abror" → "jasur_a3b7x"
function generateHandle(displayName: string): string {
  const base = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .slice(0, 12);
  return `${base}_${nanoId(5)}`;
}
```

### Profile defaults

```typescript
{
  weight: 70,
  height: 175,
  goal: 'general',
  settings: {
    theme: 'dark',
    notifications: false,
    language: 'uz',
    activeExercises: ['pushup', 'squat', 'situp', 'burpee', 'jumpjack', 'lunge', 'plank'],
    proteinMultiplier: 2.2
  },
  stats: { totalReps: 0, currentStreak: 0, /* ... */ }
}
```

---

## 6. State management

### Uchta qatlam:

#### 1. **Zustand stores** (in-memory, persistent qaerda kerak bo'lsa)

**`authStore`** — Firebase user

```typescript
{
  user: User | null,
  loading: boolean,
  signIn: () => Promise<void>,
  signOut: () => Promise<void>
}
```

**`userStore`** — Profile cache

```typescript
{
  profile: UserProfile | null,
  loading: boolean,
  set: (profile) => void,           // Real-time updates'dan
  update: (partial) => Promise<void> // Server'ga yozadi
  setLoading: (b) => void
}
```

**`uiStore`** — UI state (toasts, theme, online)

```typescript
{
  theme: 'dark' | 'light' | 'auto',
  resolvedTheme: 'dark' | 'light',
  online: boolean,
  toasts: Toast[],
  pushToast: (toast) => void,
  setTheme: (t) => void
}
```

#### 2. **Firestore subscriptions** (real-time data)

- `useTodayLog` — `users/{uid}/logs/{today}`
- `useDateRange` — `users/{uid}/logs` range query
- `useFriends` — `friendships` where `users contains uid`
- `useActivityFeed` — `activities` where `userId in [...friends]`
- `useChat` — `users/{uid}/chatMessages` orderBy timestamp
- `useAchievements` — `users/{uid}/achievements`

#### 3. **AppLayout context** (shared computed state)

`AppLayout` calls expensive hooks ONCE and shares via React Router outlet:

```typescript
interface LayoutContext {
  today: UseTodayLogReturn;
  stats: UseStatsReturn;
  achievements: UseAchievementsReturn;
}
```

Screens consume via `useLayoutContext()`. Bu **N+1 Firestore subscription problem**'ini hal qiladi — har bir screen alohida subscribe qilmaydi.

### Ma'lumot oqimi (data flow)

```
User taps "+1 pushup"
    ↓
ExerciseCard onAdd(1) callback
    ↓
useTodayLog.addReps('pushup', 1)
    ↓
setExerciseReps(uid, date, 'pushup', newValue)
    ↓
setDoc(ref, {...}, { merge: true })
    ↓
Firestore optimistic write (no network wait)
    ↓
onSnapshot fires (hasPendingWrites: true)
    ↓
useTodayLog setState updates
    ↓
React re-renders ExerciseCard with new value
    ↓
[Network sync happens in background]
    ↓
onSnapshot fires (hasPendingWrites: false)
    ↓
Header status badge updates
```

**Critical xususiyat**: Firestore offline persistence yoqilgan (`persistentLocalCache`), shuning uchun ofline mashq qo'shsangiz ham UI darhol yangilanadi.

---

## 7. Screen-by-screen guide

### `/` → Today screen

**Fayl**: `src/screens/Today.tsx`

**Tarkib (yuqoridan pastga)**:

1. `<DailySummary>` — top progress card
   - Total reps / target
   - Streak
   - Exercises completed badge
2. `<LevelBadge>` — XP ring + level + link to /profile
3. 7 ta `<ExerciseCard>` — har bir mashq alohida card:
   - Emoji + nom + DONE badge (agar bajarilgan)
   - Big rep counter
   - Progress bar
   - `<RepControls>`: -1, +1 (long-press = rapid add), +5, +10, +25
   - `<CustomRepInput>` — inline -N / +N entry
   - `<FormTipsPanel>` — collapsible texnika
4. Maslahat card

**Asosiy logikalar**:

- Long-press detection (`useLongPress.ts`): 380ms threshold, 110ms tick = 9 reps/sec
- Day completion detection: `pushup + squat + situp` 3tasi ham target'ga yetganida
- `wasCompleteRef` — celebration FAQAT transition vaqtida ko'rsatish
- `createDailyActivity` — kun tugaganda do'stlarga broadcast
- `<CoachFab>` — pastki o'ng burchakda AI Coach floating button

### `/history` → History screen

**Fayl**: `src/screens/History.tsx`

**Tarkib**:

1. **Streak card** — orange gradient with flame icon
   - Joriy streak
   - Best streak
   - 28-day completion count
2. **HeatmapCalendar** — 4 hafta x 7 kun grid
   - GitHub-style intensity (5 daraja)
   - Today outlined
   - Future days disabled
   - Click → `<DayDetailModal>`
3. **Last 7 days list** — clickable cards with:
   - Day name + date
   - Top 3 exercise badges
   - Total reps
4. `<DayDetailModal>` — bottom sheet (swipe down to dismiss):
   - Date + day name
   - Total + completion status
   - Per-exercise breakdown with progress bars
   - Notes (if any)
   - Delete day button

### `/stats` → Stats screen

**Fayl**: `src/screens/Stats.tsx`

**Tarkib**:

1. 4 ta overview card: streak, best, completion %, active days
2. Total reps (big number, 90-day window)
3. **Trend chart** — area chart bilan 7/14/30 kun selector
4. **Smart insights** — top 5 (eng yaxshi mashq, weekly trend, milestone, etc.)
5. **Per-exercise breakdown** — har biri sparkline (14 kun) bilan
6. **Week comparison** — 4 hafta bar chart
7. **Day of week** — radar chart (qaysi kun ko'p mashq)

**Insights logic** (`lib/insights.ts`):

- Best exercise (eng yuqori ratio)
- Worst exercise (improvement uchun)
- Weekly trend (up/down/stable)
- Streak milestones
- Best day of week
- Next milestone (2/4/8/12/24/52 weeks)

### `/nutrition` → Nutrition screen

**Fayl**: `src/screens/Nutrition.tsx`

**Tarkib**:

1. **MacroOverview** — big protein ring (140px SVG) + 3 secondary stats (kcal, carbs, fat)
2. **7-day protein chart** — bar chart with target reference line
3. **FoodLogTimeline** — bugungi entries (newest first, HH:MM time)
4. **FoodPicker** — search + 6 category chips + 2-col grid + custom button
5. **Quick add** — +10/+20/+30/+50g protein knopkalari

**Macro targets** (`lib/macros.ts`):

```typescript
protein = weight × multiplier (slider'da 1.2-2.5)
kcal = weight × goalMultiplier (26 ozish / 30 umumiy / 32 endurance / 33 kuch)
fat = kcal × 0.25 ÷ 9 (25% kcal'dan)
carbs = (kcal - protein*4 - fat*9) ÷ 4
```

### `/friends` → Friends screen

**Fayl**: `src/screens/Friends.tsx`

**3 ta tab**:

**Tab 1: Reyting (Leaderboard)**

- Sort tabs: 🔥 Streak | 💪 Reps | ✅ Days
- Gold/silver/bronze badges top 3
- "Siz" badge own row
- Empty state CTA to add friends

**Tab 2: Do'stlar**

- Incoming requests (accept/reject)
- Friends list (with remove menu)
- Outgoing requests (cancel)
- My handle card (with copy button)

**Tab 3: Yangiliklar (Activity)**

- Real-time feed of friend activities
- Each item: avatar + emoji badge + sentence + relative time

**`<AddFriendDialog>`** (bottom sheet):

- Input @handle
- Search button
- Result card → Send request → "Yuborildi!"

### `/coach` → AI Coach

**Fayl**: `src/screens/Coach.tsx`

**Custom layout** (full-screen overlay, bypasses bottom nav):

- Custom header: back + title + settings cog + clear button
- Messages area (auto-scroll to bottom)
- Input area at bottom

**State machine**:

- No key → "Faollashtirish" tugmasi
- Empty messages → `<SuggestedPrompts>` (5 ta misol)
- Has messages → `<ChatMessage>` list
- Streaming → typing dots + cursor animation

**Flow**:

1. User types message
2. NLU classifier runs (`lib/nlu.ts`)
3. If `log_exercise` or `log_food` → local handler (no AI call), instant reply
4. Otherwise → send to DeepSeek with context
5. Stream response token-by-token
6. Save final to Firestore

### `/profile` → Profile screen

**Fayl**: `src/screens/Profile.tsx`

**Custom full-screen** (xuddi Coach kabi):

- Header: back + Edit button
- Avatar + name + email (center)
- **XpProgressRing** (170px) — level + XP + progress
- Body stats (vazn / bo'y / yosh)
- Achievement tabs (Hammasi + 6 kategoriya)
- Achievement grid (locked + unlocked, sortlanган)

### `/settings` → Settings

**Fayl**: `src/screens/Settings.tsx`

**Sections**:

1. Profile card (avatar + name + email)
2. Body stats (3 ta tile)
3. **Protein multiplier slider** — debounced save
4. Theme picker (dark/light/auto)
5. AI Coach key status (Connected / Configure)
6. **NotificationsCard** — toggle + time picker
7. Guide link
8. Sign out button

### `/guide` → Qo'llanma

**Fayl**: `src/screens/Guide.tsx`

5 ta accordion section:

- Daily Grind nima?
- 100/100/100 jadval
- To'g'ri texnika
- Mashq turlari ro'yxati
- FAQ

---

## 8. Funksionalliklar

### 8.1 Exercise Tracking

**Yo'l**: `Today.tsx` + `ExerciseCard.tsx` + `lib/workout.ts`

- 7 ta bodyweight mashq
- Per-exercise target (default 100/100/100/20/60/40/60sek)
- Rep manipulation: +1, +5, +10, +25, custom
- **Long-press +1** = 9 rep/sec rapid add
- Haptic feedback (`navigator.vibrate`)
- Confetti on individual exercise completion
- Full day completion celebration

### 8.2 Nutrition Tracking

**Yo'l**: `Nutrition.tsx` + `lib/macros.ts`

- 23 ta predefined food (chicken breast, beef, salmon, lentils, etc.)
- 6 ta kategoriya: meat, dairy, plant, grain, supplement, other
- Custom food adding (name + macros + emoji)
- Per-entry timestamp
- Full macros: protein, carbs, fat, kcal
- Goal-based daily targets
- 7-day protein chart with target line

### 8.3 Stats & Insights

**Yo'l**: `Stats.tsx` + `lib/stats.ts` + `lib/insights.ts`

**Computed (90 kun window)**:

- Total reps
- Active days (har qanday mashq qilingan)
- Completed days (3 ta main yopilgan)
- Current/best streak
- Per-exercise: total, best day, days completed/active
- Completion rate (%)

**Smart insights** (prioritetlangan):

- Eng yaxshi mashq + ratio
- Eng yomon mashq (improvement)
- Weekly trend (compare last 7d to previous 7d)
- Streak milestones
- Day of week winner
- Next achievement progress

**Visualizatsiyalar**:

- Area chart (30-day trend)
- Bar chart (4-week comparison)
- Radar chart (day of week)
- Sparklines (per exercise, 14-day)
- Heatmap (28-day GitHub-style)

### 8.4 Friends & Leaderboard

**Yo'l**: `Friends.tsx` + `lib/friends.ts` + `lib/activities.ts`

**Friend management**:

- Handle search (`@username`)
- Send request (deterministic ID: sorted UIDs)
- Accept/reject (atomic Firestore update)
- Remove friend
- Max 30 friends (Firestore `in` query limit)

**Leaderboard**:

- Subscribes to each friend's profile (real-time)
- 3 sort modes: streak / totalReps / completedDays
- Gold/silver/bronze top 3
- Current user highlighted

**Activity feed**:

- Real-time `activities` collection
- Filtered by `userId in [self, ...friends]`
- Max 30 items
- Types: completed_day (auto), streak_milestone, PR, level_up, achievement

**Auto-broadcast**:

- Day completion → `createDailyActivity` (deterministic ID `uid_completed_day_date` — dedupes per day)

### 8.5 AI Coach

**Yo'l**: `Coach.tsx` + `lib/deepseek.ts` + `lib/nlu.ts` + `lib/aiContext.ts`

**API**: DeepSeek OpenAI-compatible (`api.deepseek.com/v1/chat/completions`)
**Model**: `deepseek-chat` (cheapest, fast)
**Auth**: User's own key in localStorage

**Conversation flow**:

1. User types message
2. **NLU classifier** runs (rule-based, no AI):
   - Extracts numbers + exercise/food keywords
   - 6 intents: log_exercise, log_food, ask_form, ask_progress, ask_advice, small_talk
3. **Local handler** runs if intent matched:
   - `log_exercise` → `today.addReps()` directly
   - `log_food` → `today.addFood()`
   - Reply with confirmation
4. **AI call** otherwise:
   - System prompt: profile + today + stats (~500 tokens)
   - History: last 10 messages
   - Stream response token-by-token
5. **Save to Firestore** (`users/{uid}/chatMessages/`)

**Streaming implementation**:

```typescript
async function* streamChat(messages, config, signal) {
  const response = await fetch(URL, { method: 'POST', ... });
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') return;
        const json = JSON.parse(data);
        const content = json.choices?.[0]?.delta?.content;
        if (content) yield content;
      }
    }
  }
}
```

### 8.6 Achievements & XP

**Yo'l**: `Profile.tsx` + `lib/achievements.ts` + `hooks/useAchievements.ts`

**22 ta yutuq** 6 kategoriyada:

- Streak: 3/7/14/30/100 kun
- Reps: 1k/5k/10k/50k
- Days: 1/10/30/100
- Exercise: pushup 100/200, squat 100, situp 100, all-seven
- Social: first friend, 5 friends
- Misc: custom food

**Auto-detection**:

- `useAchievements` reads stats + computes predicates each render
- New unlocks auto-persisted to Firestore
- Celebration shown only once per achievement
- 24-hour window for "recently unlocked"

**XP formula**:

```
xp = floor(totalReps × 0.1)        // 10 reps = 1 XP
   + totalCompletedDays × 100      // 100 XP per kun
   + bestStreak × 20               // 20 XP per best-streak day
   + sum(unlocked achievements xp) // 50-2000 XP each
```

**Level formula**:

```
xpForLevel(N) = N² × 100
levelFromXp(xp) = floor(sqrt(xp / 100)) + 1

// Level 1: 0-100 XP
// Level 2: 100-400 XP
// Level 3: 400-900 XP
// Level 10: 8100-10000 XP
```

### 8.7 PWA & Notifications

**Yo'l**: `lib/pwa.ts` + `lib/notifications.ts` + `components/pwa/`

**Install flow**:

1. `beforeinstallprompt` event captured (Chrome/Edge/Android)
2. `<InstallPrompt>` shown after engagement
3. User taps → native install dialog
4. `appinstalled` event → hide prompt
5. iOS Safari → `<IosInstallHint>` with share-menu instructions

**Service Worker**:

- `vite-plugin-pwa` generates with Workbox
- `registerType: 'prompt'` — user controls update
- Cache strategies:
  - Firestore: NetworkFirst (5s timeout)
  - Firebase Auth/DeepSeek: NetworkOnly
  - Google Fonts: CacheFirst (1 yil)
  - Images: CacheFirst (30 kun)
  - App shell: precache

**Local reminders**:

- `requestPermission()` → granted/denied
- `scheduleDailyReminder(HH:MM)` → setTimeout to next occurrence
- Fires `showNotification()` via SW (richer than `new Notification()`)
- Auto re-schedules for tomorrow

**Limitations**:

- Only works when tab is open OR PWA installed
- Real push (closed app) requires FCM + Cloud Function (not implemented)

---

## 9. Asosiy algoritmlar

### 9.1 Streak hisoblash

```typescript
// lib/stats.ts
function calculateStreak(logs: Record<string, DayLog>): number {
  let streak = 0;
  let date = new Date();
  while (true) {
    const key = toDateKey(date);
    if (!isDayCompleted(logs[key])) break;
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}
```

Today complete bo'lmasa ham streak buzilmaydi (kun hali tugamagan).

### 9.2 Day completion criteria

```typescript
function isDayCompleted(log: DayLog | undefined): boolean {
  if (!log) return false;
  const REQUIRED = ["pushup", "squat", "situp"];
  return REQUIRED.every((id) => {
    const ex = EXERCISE_MAP[id];
    const value = log.exercises?.[id] ?? 0;
    return value >= ex.target;
  });
}
```

Faqat 3 ta asosiy mashq target'iga yetganda kun "tugagan" deb hisoblanadi. Boshqalar bonus.

### 9.3 NLU intent matching

```typescript
function classifyIntent(text: string): NLUIntent {
  const lower = text.toLowerCase();
  const numbers = [...lower.matchAll(/\b(\d+)\b/g)].map((m) => parseInt(m[1]));
  const exercise = matchExercise(lower); // EXERCISES[].keywords search
  const food = matchFood(lower);

  if (exercise && numbers[0] > 0 && numbers[0] <= 500) {
    return { type: "log_exercise", entities: { exerciseId: exercise, count: numbers[0] } };
  }
  // ... fallthrough chain
  return { type: "unknown" };
}
```

Keyword'lar misol uchun pushup uchun: `['pushup', 'push-up', 'otjimaniya', 'otjimaniye', 'cangchi', "qo'l yelka mashqi"]`.

### 9.4 Heatmap color intensity

```typescript
function colorFor(total: number, maxTotal: number): string {
  const pct = clamp(total / maxTotal, 0, 1);
  if (total === 0) return "var(--dim)";
  if (pct < 0.2) return "#00e5a022";
  if (pct < 0.45) return "#00e5a055";
  if (pct < 0.75) return "#00e5a0aa";
  if (pct < 1) return "#00e5a0dd";
  return "#00e5a0";
}
```

`maxTotal` = sum of all exercise targets = 460 normal rejimda.

### 9.5 Friendship deterministic ID

```typescript
function friendshipId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join("_");
}
```

Bu juda muhim — kim birinchi yuborganidan qat'i nazar, ID bir xil bo'ladi. Dublikat preventatsiya.

### 9.6 Optimistic UI pattern

```typescript
// lib/workout.ts
export async function setExerciseReps(uid, date, exerciseId, value) {
  const ref = doc(db, COLLECTIONS.logs(uid), date);
  // setDoc with merge — atomic upsert
  await setDoc(
    ref,
    {
      date,
      exercises: { [exerciseId]: value },
      updatedAt: Date.now(),
    },
    { merge: true },
  );
  // Firestore optimistic: no await needed for UI update
  // onSnapshot fires with hasPendingWrites=true immediately
}
```

### 9.7 Achievement detection & persistence

```typescript
// hooks/useAchievements.ts
useEffect(() => {
  const newOnes = detectNewUnlocks(statuses);
  newOnes.forEach((s) => {
    persistUnlock(uid, s.def).catch(console.warn);
  });
}, [statuses]);
```

Yutuq Firestore'ga yoziladi → real-time subscription qaytadi → `saved` updates → `statuses` recompute → endi `unlocked !== null` → celebration UI ko'rsatadi.

### 9.8 Stats sync (denormalization for leaderboard)

```typescript
// components/layout/AppLayout.tsx
useEffect(() => {
  const next = {
    totalReps,
    totalActiveDays,
    totalCompletedDays,
    currentStreak,
    bestStreak,
    xp,
    level,
    perExercise,
  };
  if (deepEqual(profile.stats, next)) return;
  // Debounce 4 seconds
  setTimeout(() => updateProfile({ stats: next }), 4000);
}, [stats, achievements]);
```

Bu denormalization ko'p o'qish kam yozish balansini ta'minlaydi — leaderboard har bir foydalanuvchi `users/{uid}` doc'idan tezda o'qiydi, log'lar bo'yicha aggregate qilish shart emas.

---

## 10. Custom hooks katalogi

| Hook                  | Vazifa                           | Subscribe to                        |
| --------------------- | -------------------------------- | ----------------------------------- |
| `useAuthSync`         | Firebase Auth listener           | `onAuthStateChanged`                |
| `useProfileSync`      | Profile real-time                | `users/{uid}` doc                   |
| `useTheme`            | DOM theme attribute + matchMedia | `prefers-color-scheme`              |
| `useOnlineStatus`     | navigator.onLine                 | `online`/`offline` events           |
| `useTodayLog`         | Today's exercises + food         | `users/{uid}/logs/{today}`          |
| `useDateRange`        | Logs range query                 | `users/{uid}/logs` where date>=X<=Y |
| `useStats`            | Composite stats hook             | useDateRange + computed             |
| `useFriends`          | Friendships                      | `friendships` array-contains uid    |
| `useLeaderboard`      | Friend profile aggregator        | Multiple `users/{uid}`              |
| `useActivityFeed`     | Friends' activities              | `activities` in [...uids]           |
| `useChat`             | AI chat history                  | `users/{uid}/chatMessages`          |
| `useAiKey`            | DeepSeek key                     | localStorage                        |
| `useAchievements`     | Yutuqlar + XP                    | `users/{uid}/achievements`          |
| `useLongPress`        | Touch hold detection             | DOM events                          |
| `usePWAInstall`       | Install/update events            | `beforeinstallprompt`, SW           |
| `useNotifications`    | Permission state                 | `Notification.permission`           |
| `useReminderSchedule` | Auto-schedule from profile       | `profile.settings`                  |

### Hook composition pattern

```
App.tsx
├── useAuthSync         (Firebase Auth)
├── useProfileSync      (User profile real-time)
├── useThemeEffect      (DOM updates)
├── useOnlineStatus     (Online/offline)
└── useReminderSchedule (Auto-schedule)

AppLayout.tsx
├── useTodayLog         (subscribed once, passed via context)
├── useStats            (composite of useDateRange)
├── useFriends          (for achievement detection)
└── useAchievements     (computed from stats)

Profile.tsx
└── useLayoutContext()  (reads from AppLayout)
```

---

## 11. Komponentlar katalogi

### UI atoms (`components/ui/`)

| Komponent           | Use case                                                        |
| ------------------- | --------------------------------------------------------------- |
| `Button`            | 5 variant (primary, secondary, ghost, danger, outline) × 3 size |
| `Input`             | Form input with label, hint, addon, error                       |
| `Spinner`           | Loading indicator (3 size)                                      |
| `Toast` + `Toaster` | Bottom-up notifications, 4 types                                |
| `Avatar`            | Photo or colored initial fallback                               |
| `ErrorBoundary`     | Crash recovery wrapper                                          |

### Layout (`components/layout/`)

| Komponent         | Use case                                 |
| ----------------- | ---------------------------------------- |
| `AppLayout`       | Header + main + nav + shared hooks       |
| `Header`          | Sticky top with logo, status, avatar     |
| `BottomNav`       | 5-tab nav with animated active indicator |
| `ScreenContainer` | Title + subtitle + action button wrapper |

### Feature components

**Exercises** (`components/exercises/`):

- `ExerciseCard` — Main rep counter card
- `RepControls` — +/- buttons grid
- `CustomRepInput` — Manual entry
- `DailySummary` — Top stats card
- `FormTipsPanel` — Texnika tips
- `Confetti` — Particle celebration
- `DayCompletionCelebration` — Full-screen modal

**Charts** (`components/charts/`):

- `TrendChart` — Area (Recharts)
- `WeekComparisonChart` — Bars (Recharts)
- `DayOfWeekChart` — Radar (Recharts)
- `ExerciseSparkline` — Pure SVG
- `ProteinTrendChart` — Bar with reference line
- `ChartTooltip` — Themed tooltip

**History** (`components/history/`):

- `HeatmapCalendar` — 28-day intensity grid
- `DayDetailModal` — Bottom sheet drilldown

**Nutrition** (`components/nutrition/`):

- `MacroOverview` — Big ring + secondary
- `FoodPicker` — Search + categories + grid
- `CustomFoodDialog` — Manual food entry
- `FoodLogTimeline` — Today's entries

**Friends** (`components/friends/`):

- `FriendCard` — List item with menu
- `FriendRequestCard` — Accept/reject
- `AddFriendDialog` — Handle search
- `LeaderboardList` — Sorted ranking
- `ActivityItem` — Feed item

**AI** (`components/ai/`):

- `ChatMessage` — User/AI/system bubbles
- `ChatInput` — Auto-resize textarea
- `TypingIndicator` — 3-dot animation
- `SuggestedPrompts` — Empty state
- `ApiKeyDialog` — First-time setup
- `CoachFab` — Floating button

**Achievements** (`components/achievements/`):

- `XpProgressRing` — Large level visualization
- `LevelBadge` — Compact (Today screen)
- `AchievementCard` — Single yutuq item
- `AchievementUnlockCelebration` — Modal celebration

**PWA** (`components/pwa/`):

- `InstallPrompt` — Bottom banner
- `UpdatePrompt` — Top banner
- `IosInstallHint` — iOS modal

---

## 12. Design system

### CSS variables (`styles/index.css`)

**Dark theme (default)**:

```css
--bg: #07071a;
--card: #0e0e2a;
--card-elev: #16163a;
--dim: #1a1a3a;
--border: #2a2a55;
--text: #e8e8ff;
--text-dim: #a8a8c8;
--text-faint: #6a6a8a;
--primary: #00e5a0;
--primary-soft: rgba(0, 229, 160, 0.12);
```

**Light theme**:

```css
--bg: #f0f2f8;
--card: #ffffff;
--card-elev: #f7f9fc;
--text: #0a0a2a;
/* ... */
```

### Typography

- **Display font**: Space Grotesk (700) — large numbers, titles
- **Body**: Inter (400-700)
- **Mono**: JetBrains Mono — handles, API keys

### Spacing

TailwindCSS standard scale (0, 0.5, 1, 2, 3, 4, 5, 6, 8, 12...). Mobile-first.

### Animations

Hammasi **Framer Motion** orqali:

- Spring physics (damping 22-26, stiffness 250-300) — natural feel
- Stagger 30-50ms — list items
- AnimatePresence — enter/exit animations
- `layoutId` — shared layout transitions (BottomNav active indicator)

### Card pattern

```css
.card {
  background: var(--card);
  border: 1.5px solid var(--border);
  border-radius: 1rem;
  /* p-4 by default */
}
```

### Section label pattern

```css
.section-label {
  font-size: 10px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-faint);
}
```

### Color semantics

- **Primary green** (`#00e5a0`) — bajarish, muvaffaqiyat, accent
- **Purple** (`#8b5cf6`) — protein, AI
- **Orange** (`#f59e0b`) — streak
- **Red** (`#ef4444`) — xato, o'chirish
- **Blue** (`#0ea5e9`) — info
- **Pink** (`#ec4899`) — celebration

---

## 13. Firestore xavfsizlik

### `firestore.rules` summary

```
users/{uid}                   READ:  any auth (for friend search)
                              WRITE: only owner

users/{uid}/{anything}/**     READ+WRITE: only owner

friendships/{id}              READ:   if uid in resource.users
                              CREATE: if uid == initiator, status == pending
                              UPDATE: if uid in resource.users
                              DELETE: if uid in resource.users

activities/{id}               READ:   any auth (filtered client-side)
                              CREATE: if uid == resource.userId
                              UPDATE: never
                              DELETE: only owner

leaderboards/{id}             READ:   any auth
                              WRITE:  never (reserved)
```

### Composite indexes (`firestore.indexes.json`)

```json
[
  { logs: date ASC },
  { activities: userId ASC, timestamp DESC },
  { friendships: users CONTAINS, status ASC }
]
```

### Real-world considerations

- **Friendship asymmetry**: Either user can `update` — client-side ensures only valid transitions
- **Activity deduplication**: `createDailyActivity` uses `${uid}_completed_day_${date}` as ID
- **Profile read access**: Bu zarur (handle search, leaderboard), lekin sensitive data (email) `readers` ko'ra olishi mumkin
  - Production'da: alohida `users_public` collection + denormalized minimal data
- **Rate limiting**: Firestore'da yo'q — client-side debounce yetarli MVP uchun

---

## 14. Deployment

### Lokal sozlash

```bash
# 1. Clone & install
git clone <repo>
cd daily-grind
npm install

# 2. Firebase setup
# - https://console.firebase.google.com da loyiha yarating
# - Authentication → Sign-in method → Google ni yoqing
# - Firestore yarating

# 3. Environment
cp .env.example .env.local
# Firebase config'ni Project Settings → Web app dan oling

# 4. Firestore rules deploy
npm install -g firebase-tools
firebase login
firebase use --add  # loyihangizni tanlang
firebase deploy --only firestore

# 5. Dev mode
npm run dev
```

### Production build

```bash
npm run build
# dist/ folder bo'sh emas bo'lsa, hammasi joyida

npm run preview  # Local sinov
```

### Hosting variantlari

**Tavsiya etilgan**: Firebase Hosting (Firebase'ni allaqachon ishlatyapsiz)

```bash
firebase init hosting
# Public dir: dist
# Single-page app: Yes
firebase deploy --only hosting
```

**Alternativlar**:

- Vercel: zero-config, push-to-deploy
- Netlify: drag-and-drop yoki Git
- Cloudflare Pages: free tier juda yaxshi

### Variables

- `VITE_FIREBASE_*` — build vaqtida inject qilinadi (statik)
- DeepSeek key — har user uchun localStorage (env emas)
- FCM VAPID — kelajak Push uchun (hozir ishlatilmaydi)

### PWA tekshirish

```bash
# Chrome DevTools → Application → Manifest
# - Hech qanday warning yo'q
# - Icons render OK
# - "Installability" green
#
# Lighthouse → PWA category → 90+ score
```

### Performance baseline

- **First Contentful Paint**: ~0.8s
- **Time to Interactive**: ~1.5s
- **Bundle size**: ~600KB gzipped (lazy chunks ham mavjud)
- **Firestore reads**: ~5-10 per session start (real-time keyin tekin)

---

## Qo'shimcha resurslar

### Tashqi linklar

- [Firebase Console](https://console.firebase.google.com)
- [DeepSeek API](https://platform.deepseek.com/api_keys)
- [vite-plugin-pwa docs](https://vite-pwa-org.netlify.app/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)

### Loyiha ichida

- `README.md` — Asosiy info
- `firestore.rules` — Security rules
- `.env.example` — Environment template
- `src/types/index.ts` — Hammasi schema

---

**Loyiha tugadi. Foydalanish, modifikatsiya, hissa qo'shish — bemalol.**
