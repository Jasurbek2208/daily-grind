# 🏋️ Daily Grind

Kunlik mashq tracker — pushup, squat, sit-up va boshqalar. To'liq PWA, AI murabbiy, do'stlar va leaderboard bilan.

> O'zbekistondagi foydalanuvchilar uchun, o'zbek tilida.

## ✨ Xususiyatlar

- 💪 **7 ta bodyweight mashq** — pushup, squat, sit-up, burpee, jumping jack, lunge, plank
- 🔥 **Streak tracker** — har kunlik bajarish, kunlik motivatsiya
- 📊 **Statistika** — trend chartlar, heatmap, day-of-week tahlil
- 🥩 **Macro & ovqat** — protein/kcal/fat/carbs tracking, 23 ta oziq-ovqat + maxsus qo'shish
- 👥 **Do'stlar va leaderboard** — handle orqali qo'shish, ranking, activity feed
- 🤖 **AI Murabbiy** — DeepSeek bilan o'zbek tilida chat, lokal NLU bilan tezkor log
- 🏆 **22+ yutuq** — streak, total reps, day completion, social, exercise milestones
- ⭐ **XP/Level tizimi** — har bir mashq XP beradi, levellar achievement bonusi bilan
- 📱 **PWA** — install qiling, offline ishlaydi, push-style reminderlar
- 🌗 **Dark/Light/Auto** mavzu
- 🔐 **Firebase Auth + Firestore** — Google sign-in, real-time sync, offline-first

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript 5.6, Vite 6
- **Styling**: TailwindCSS 4 + CSS variables
- **State**: Zustand + Firestore subscriptions
- **Routing**: React Router 7
- **Charts**: Recharts + custom SVG
- **Animations**: Framer Motion 12
- **Backend**: Firebase Auth + Firestore (offline persistence)
- **AI**: DeepSeek API (streaming, o'zbek system prompt)
- **PWA**: vite-plugin-pwa + Workbox

## 🚀 Setup

### 1. Dependencies

```bash
npm install
```

### 2. Firebase

1. [Firebase Console](https://console.firebase.google.com)'da yangi loyiha yarating
2. **Authentication** → Sign-in method → Google ni yoqing
3. **Firestore** ni yarating (production mode)
4. `firestore.rules` va `firestore.indexes.json` ni Firebase'ga yuklang:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init firestore
   firebase deploy --only firestore
   ```
5. **Project settings** → Web app → config nusxalang
6. `.env.example` → `.env.local` qiling va to'ldiring

### 3. DeepSeek (ixtiyoriy)

- [platform.deepseek.com](https://platform.deepseek.com/api_keys) da kalit oling
- Ilovada **AI Coach → Sozlamalar** orqali kalitni kiriting
- Kalit faqat sizning qurilmangizda saqlanadi

### 4. Dev mode

```bash
npm run dev
```

### 5. Build

```bash
npm run build
npm run preview
```

## 📂 Loyiha tuzilishi

```
src/
├── App.tsx                  # Root + global hooks + PWA prompts
├── main.tsx                 # PWA init + render
├── components/
│   ├── achievements/        # Achievement cards, XP ring, celebration
│   ├── ai/                  # Chat UI, key dialog, FAB
│   ├── charts/              # Trend, week comparison, day-of-week
│   ├── exercises/           # Exercise card, rep controls, confetti
│   ├── friends/             # Friend cards, leaderboard, activity
│   ├── history/             # Heatmap calendar, day detail modal
│   ├── layout/              # Header, BottomNav, AppLayout
│   ├── nutrition/           # Macro overview, food picker, timeline
│   ├── profile/             # Edit profile dialog
│   ├── pwa/                 # Install/update prompts, iOS hint
│   └── ui/                  # Button, Input, Toast, Avatar, ErrorBoundary
├── config/
│   ├── achievements.ts      # 22 ta yutuq ta'rifi
│   ├── exercises.ts         # 7 ta mashq config
│   ├── firebase.ts          # Firestore + Auth init
│   └── foods.ts             # 23 ta oziq-ovqat ma'lumotlari
├── hooks/                   # Custom hooks (auth, stats, friends, chat, achievements...)
├── lib/                     # Pure libraries (dates, stats, macros, AI, NLU)
├── router/AppRoutes.tsx     # /, /history, /stats, /nutrition, /friends, /coach, /profile, ...
├── screens/                 # Top-level page components
├── store/                   # Zustand stores (auth, user, ui)
├── styles/                  # Global CSS
└── types/index.ts           # Hammasi shu yerda
```

## 🔐 Firestore data model

```
users/{uid}                        — UserProfile (displayName, weight, settings, stats, ...)
  ├─ logs/{date}                   — DayLog (exercises, foodEntries, notes)
  ├─ achievements/{achievementId}  — Achievement (id, xp, unlockedAt)
  └─ chatMessages/{messageId}      — ChatMessage (role, content, intent)

friendships/{pairId}               — Friendship (users[], status, denormalized names)
activities/{activityId}            — FriendActivity (userId, type, data, timestamp)
leaderboards/{weekId}              — (reserved for future Cloud Functions)
```

Xavfsizlik qoidalari: `firestore.rules` fayliga qarang.

## 📊 Skriptlar

```bash
npm run dev        # Dev server (HMR, no PWA)
npm run build      # Production build (PWA active)
npm run preview    # Preview build
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
```

## 🎯 11-bosqichli rivojlanish

1. ✅ Skeleton — Vite + types + Firebase setup
2. ✅ Auth + State — Google sign-in, profile, onboarding
3. ✅ Data layer — Firestore hooks, offline persistence
4. ✅ Layout + Routing — bottom nav, screens
5. ✅ Today polish — long-press, confetti, completion
6. ✅ History + Stats — heatmap, 4 chart, insights
7. ✅ Nutrition — 23 food, macros, 7-day chart
8. ✅ Friends — handle search, leaderboard, activity feed
9. ✅ AI Coach — DeepSeek streaming, NLU, persistence
10. ✅ PWA + Notifications — install, offline, reminders
11. ✅ Achievements + Polish — 22 yutuq, XP/Level, profile

## 📜 License

MIT

## 🙏 Acknowledgements

- DeepSeek (low-cost AI)
- Firebase (auth + db)
- Lucide (icons)
- Recharts (chart library)
- Framer Motion (animations)
