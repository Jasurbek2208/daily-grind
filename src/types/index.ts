// ═══════════════════════════════════════
// EXERCISE TYPES
// ═══════════════════════════════════════
export type ExerciseId = "pushup" | "squat" | "situp" | "burpee" | "jumpjack" | "lunge" | "plank";

export interface Exercise {
  id: ExerciseId;
  name: string;
  emoji: string;
  /** Default daily target */
  target: number;
  /** Hex color */
  color: string;
  /** Muscles worked (Uzbek) */
  muscles: string;
  /** Unit ('ta' by default, 'sek' for plank) */
  unit?: "ta" | "sek";
  /** Step-by-step proper form tips */
  formTips: string[];
  /** Brief description */
  description: string;
  /** For AI/NLU — keywords that mean this exercise */
  keywords: string[];
}

// ═══════════════════════════════════════
// DAILY LOG
// ═══════════════════════════════════════
export interface DayLog {
  /** YYYY-MM-DD */
  date: string;
  /** Reps per exercise */
  exercises: Partial<Record<ExerciseId, number>>;
  /** Logged food entries for the day */
  foodEntries?: FoodEntry[];
  /** Optional user note */
  notes?: string;
  /** When the day was fully completed (all main 3 exercises) */
  completedAt?: number;
  /** Last update timestamp */
  updatedAt: number;
}

// ═══════════════════════════════════════
// USER PROFILE
// ═══════════════════════════════════════
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  /** Body weight in kg */
  weight: number;
  /** Height in cm */
  height: number;
  age?: number;
  goal: FitnessGoal;
  createdAt: number;
  settings: UserSettings;
  stats: UserStats;
  /** Unique searchable handle (for friend search) */
  handle: string;
  /** Short unique referral code (used in invite link) — stable for the lifetime of the account */
  referralCode?: string;
  /** Virtual currency balance — earned via referrals and other rewards */
  points?: number;
  /** Lifetime points earned (never decreases) — for analytics/levels */
  totalPointsEarned?: number;
  /** If this user signed up via someone's referral link, store the referrer's UID.
   *  IMPORTANT: never exposed in the UI to the referred user. Backend-only attribution. */
  referredBy?: string | null;
  /** Whether the referral reward has already been credited for this user */
  referralRewardClaimed?: boolean;
  /** Published ECDH P-256 public key (JWK JSON) for E2E chat. Private key stays on device. */
  publicKey?: string;
}

export type FitnessGoal = "strength" | "endurance" | "weight_loss" | "general";

export interface UserSettings {
  theme: "dark" | "light" | "auto";
  notifications: boolean;
  /** HH:MM format */
  reminderTime?: string;
  language: "uz" | "en" | "ru";
  /** Override default exercise targets */
  customTargets?: Partial<Record<ExerciseId, number>>;
  /** Which exercises are active for the user */
  activeExercises: ExerciseId[];
  /** Protein per kg of bodyweight (default 2.2) */
  proteinMultiplier: number;
}

export interface UserStats {
  totalReps: number;
  totalActiveDays: number;
  totalCompletedDays: number;
  currentStreak: number;
  bestStreak: number;
  xp: number;
  level: number;
  perExercise: Partial<Record<ExerciseId, ExerciseStats>>;
}

export interface ExerciseStats {
  totalReps: number;
  bestDay: number;
  daysCompleted: number;
  daysActive: number;
}

// ═══════════════════════════════════════
// REFERRALS
// ═══════════════════════════════════════
/**
 * A referral relationship document. One per (referrer → referred) edge.
 * Doc id = `${referrerUid}_${referredUid}` so it's idempotent.
 * Created when a new user signs up with someone's referral code.
 *
 * Visibility rules (enforced by Firestore rules):
 *  - The referrer CAN read the doc (sees who they invited).
 *  - The referred user CANNOT read it (they should never learn they're someone's referral).
 */
export interface Referral {
  id: string;
  /** UID of the person who shared the link */
  referrerUid: string;
  /** UID of the person who joined via the link */
  referredUid: string;
  /** Denormalized for cheap UI rendering on the referrer side */
  referredName: string;
  referredPhoto: string | null;
  referredHandle: string;
  /** Points awarded to the referrer when this relationship is processed */
  referrerReward: number;
  /** Points awarded to the referred user when they joined */
  referredReward: number;
  /** Has the referrer already self-credited their reward?
   *  Flipped to true by the referrer's client once they've incremented their own points. */
  referrerCredited: boolean;
  /** Server timestamp (ms) */
  createdAt: number;
}

export type PointsTxnReason =
  | "referral_referrer" // I invited someone
  | "referral_referred" // I joined via someone's link
  | "spend" // purchase in points shop (future)
  | "bonus"; // admin/manual grant (future)

export interface PointsTransaction {
  id: string;
  uid: string;
  amount: number; // positive = credit, negative = debit
  reason: PointsTxnReason;
  /** Optional related entity (e.g. referral id, item id) */
  ref?: string;
  createdAt: number;
}

// ═══════════════════════════════════════
// FRIENDS / SOCIAL
// ═══════════════════════════════════════
export interface Friendship {
  /** Sorted pair of UIDs joined by `_` */
  id: string;
  users: [string, string];
  status: "pending" | "accepted" | "blocked";
  initiator: string;
  createdAt: number;
  updatedAt: number;

  // ── Denormalized fields for UI (avoid extra queries) ──
  initiatorName?: string;
  initiatorPhoto?: string | null;
  initiatorHandle?: string;
  receiverName?: string;
  receiverPhoto?: string | null;
  receiverHandle?: string;
}

export interface FriendActivity {
  id: string;
  userId: string;
  userDisplayName: string;
  userPhoto: string | null;
  type: ActivityType;
  data: ActivityData;
  timestamp: number;
  /** UIDs of users who gave kudos to this activity */
  kudosGivers?: string[];
}

export type ActivityType = "completed_day" | "streak_milestone" | "personal_record" | "level_up" | "achievement_unlocked";

export interface ActivityData {
  totalReps?: number;
  streak?: number;
  exerciseId?: ExerciseId;
  recordValue?: number;
  level?: number;
  achievementId?: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string | null;
  /** Sum of all reps in the period */
  totalReps: number;
  /** Days fully completed */
  completedDays: number;
  streak: number;
  rank: number;
}

export interface LeaderboardPeriod {
  /** week_2026_03, month_2026_01 */
  id: string;
  type: "weekly" | "monthly" | "all_time";
  startDate: string;
  endDate: string;
  entries: LeaderboardEntry[];
  updatedAt: number;
}

// ═══════════════════════════════════════
// CHALLENGES (1v1 friend duels)
// ═══════════════════════════════════════
export type ChallengeStatus =
  | "pending"     // sent, awaiting opponent's accept
  | "active"      // accepted, in progress
  | "completed"   // window ended, winner determined
  | "declined"    // opponent declined
  | "cancelled";  // sender cancelled before accept

export type ChallengeMetric =
  | "totalReps"   // sum of all exercise reps in window
  | "pushup"
  | "squat"
  | "situp"
  | "burpee";

export interface Challenge {
  /** Random id */
  id: string;
  /** Sorted pair [uidA, uidB] for cheap "array-contains" queries */
  users: [string, string];
  /** Who created the challenge */
  fromUid: string;
  /** Opponent */
  toUid: string;
  status: ChallengeStatus;
  metric: ChallengeMetric;
  /** Goal value; first to reach wins. 0 = no fixed target (highest at end wins) */
  target: number;
  /** Duration in days from acceptance */
  durationDays: number;
  /** ms — when challenge starts counting (set on accept). null while pending */
  startsAt: number | null;
  /** ms — when challenge ends. null while pending */
  endsAt: number | null;
  /** Current progress per uid */
  progress: Record<string, number>;
  /** Last time each side pushed an update (ms) */
  progressUpdatedAt: Record<string, number>;
  /** UID of declared winner once status=completed */
  winnerUid: string | null;
  createdAt: number;
  updatedAt: number;
  // Denormalized display fields
  fromName: string;
  fromPhoto: string | null;
  fromHandle: string;
  toName: string;
  toPhoto: string | null;
  toHandle: string;
}

// ═══════════════════════════════════════
// NUTRITION
// ═══════════════════════════════════════
export interface Food {
  id: string;
  name: string;
  /** Per default serving (size described in `serving`) */
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
  /** e.g. '100g', '1 ta', '200ml' */
  serving: string;
  emoji?: string;
  category: FoodCategory;
}

export type FoodCategory = "meat" | "dairy" | "plant" | "grain" | "supplement" | "other";

export interface FoodEntry {
  id: string;
  /** Source food id (omitted for custom entries) */
  foodId?: string;
  name: string;
  /** Multiplier on the food's default serving (e.g. 2 means double portion) */
  servings: number;
  /** Macros for THIS entry (already multiplied by servings) */
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
  emoji?: string;
  /** When the food was logged */
  timestamp: number;
}

// ═══════════════════════════════════════
// E2E CHAT (1:1 friend messaging)
// ═══════════════════════════════════════
/**
 * A 1:1 conversation between two friends. Doc id = sorted UID pair (same shape
 * as friendshipId). Stores only ENCRYPTED metadata; message bodies live in the
 * `messages` subcollection. Firebase never sees plaintext.
 */
export interface Conversation {
  /** Sorted `${uidA}_${uidB}` */
  id: string;
  users: [string, string];
  /** Encrypted preview of the last message */
  lastCiphertext?: string;
  lastIv?: string;
  lastSenderUid?: string;
  lastMessageAt?: number;
  /** Unread message count per uid */
  unread?: Record<string, number>;
  /** uid → timestamp(ms) of their last "typing" ping */
  typing?: Record<string, number>;
  createdAt: number;
  updatedAt: number;
}

/** A single encrypted chat message (lives under conversations/{id}/messages). */
export interface ConversationMessage {
  id: string;
  senderUid: string;
  /** base64 AES-GCM ciphertext */
  ciphertext: string;
  /** base64 12-byte IV */
  iv: string;
  createdAt: number;
}

/** A message after local decryption (UI model). */
export interface DecryptedMessage {
  id: string;
  senderUid: string;
  text: string;
  createdAt: number;
  /** True when the ciphertext could not be decrypted on this device */
  failed?: boolean;
}

// ═══════════════════════════════════════
// AI COACH
// ═══════════════════════════════════════
export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  intent?: NLUIntent;
  /** If assistant suggests a structured action */
  action?: ChatAction;
  /** Token usage (for cost tracking) */
  usage?: { input: number; output: number };
}

export type ChatActionType = "add_reps" | "set_target" | "show_stats" | "create_plan" | "remind" | "log_food";

export interface ChatAction {
  type: ChatActionType;
  payload: Record<string, unknown>;
  /** Human-readable explanation of the action */
  description: string;
  /** Whether action was confirmed by user */
  confirmed?: boolean;
}

/** Intent detected by NLU classifier */
export interface NLUIntent {
  type: "log_exercise" | "ask_progress" | "ask_advice" | "set_goal" | "log_food" | "ask_form" | "small_talk" | "unknown";
  entities?: {
    exerciseId?: ExerciseId;
    count?: number;
    foodId?: string;
    grams?: number;
    timeframe?: "today" | "yesterday" | "week" | "month";
  };
  confidence?: number;
}
// export interface NLUIntent {
//   intent:
//     | 'log_exercise'
//     | 'ask_progress'
//     | 'ask_advice'
//     | 'set_goal'
//     | 'log_food'
//     | 'ask_form'
//     | 'small_talk'
//     | 'unknown';
//   confidence: number;
//   entities: NLUEntity[];
// }

export interface NLUEntity {
  type: "exercise" | "number" | "time" | "food" | "duration";
  value: string | number;
  raw: string;
}

// ═══════════════════════════════════════
// ACHIEVEMENTS
// ═══════════════════════════════════════
export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp: number;
  category: "streak" | "reps" | "days" | "exercise" | "social" | "misc" | "referral" | "duel";
  unlockedAt: number;
}

export interface AchievementCondition {
  type: "streak" | "total_reps" | "days_completed" | "exercise_total" | "level";
  value: number;
  exerciseId?: ExerciseId;
}

export interface UnlockedAchievement {
  achievementId: string;
  unlockedAt: number;
}

// ═══════════════════════════════════════
// SYNC / OFFLINE
// ═══════════════════════════════════════
export interface PendingSync {
  id: string;
  type: "add_reps" | "update_log" | "set_profile";
  payload: unknown;
  timestamp: number;
  retries: number;
}

// ═══════════════════════════════════════
// INSIGHTS (for stats screen)
// ═══════════════════════════════════════
export interface Insight {
  id: string;
  icon: string;
  title: string;
  /** Markdown-supported text */
  body: string;
  /** Importance for sorting */
  priority: number;
  /** Sentiment for coloring */
  tone: "positive" | "neutral" | "warning" | "celebrate";
}