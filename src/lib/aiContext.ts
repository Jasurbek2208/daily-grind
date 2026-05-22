import { EXERCISE_MAP, EXERCISES } from '@/config/exercises';
import { calculateMacroTargets, sumMacros } from '@/lib/macros';
import type { DayLog, UserProfile } from '@/types';

const GOAL_LABELS: Record<UserProfile['goal'], string> = {
  general: "umumiy salomatlik",
  strength: "kuch va massa",
  endurance: "chidamlilik",
  weight_loss: "ozish"
};

interface AiContextInput {
  profile: UserProfile;
  todayLog: DayLog | null;
  stats: {
    currentStreak: number;
    bestStreak: number;
    totalReps: number;
    completedDays: number;
    activeDays: number;
  };
}

/**
 * Build a concise Uzbek system prompt with the user's current state.
 * Kept under ~500 tokens to minimize cost.
 */
export function buildSystemPrompt(input: AiContextInput): string {
  const { profile, todayLog, stats } = input;
  const macros = sumMacros(todayLog?.foodEntries);
  const targets = calculateMacroTargets(profile);

  // Today's exercise progress (top 3 main)
  const mainExercises = (['pushup', 'squat', 'situp'] as const)
    .map((id) => {
      const ex = EXERCISE_MAP[id];
      const done = todayLog?.exercises?.[id] ?? 0;
      return `${ex.name}: ${done}/${ex.target}`;
    })
    .join(', ');

  return `Sen "Daily Grind" mashq ilovasining shaxsiy AI murabbiyisan.

FOYDALANUVCHI:
- Ism: ${profile.displayName}
- Tana: ${profile.weight}kg, ${profile.height}sm${profile.age ? `, ${profile.age} yosh` : ''}
- Maqsad: ${GOAL_LABELS[profile.goal]}
- Protein maqsadi: ${targets.protein}g/kun (${profile.settings.proteinMultiplier}x og'irlik)

BUGUNGI HOLATI:
- Mashqlar: ${mainExercises}
- Protein: ${Math.round(macros.protein)}g / ${targets.protein}g
- Kaloriya: ${Math.round(macros.kcal)} / ${targets.kcal}

UMUMIY STATISTIKA:
- Joriy streak: ${stats.currentStreak} kun
- Eng yaxshi streak: ${stats.bestStreak} kun
- Jami: ${stats.totalReps} ta mashq, ${stats.completedDays} ta tugatilgan kun

MAVJUD MASHQLAR: ${EXERCISES.map((e) => `${e.name} (maqsad ${e.target})`).join(', ')}

QOIDALAR:
1. O'zbek tilida javob ber (foydalanuvchi rus yoki ingliz tilida yozsa, o'sha tilda).
2. Qisqa va aniq bo'l — 2-4 jumla yetarli. Faqat batafsil so'rasa uzayt.
3. Do'stona, motivatsion, lekin haqiqatchi. Yolg'on maqtov yo'q.
4. Aniq raqamlar va amaliy maslahatlar ber.
5. Salomatlik haqidagi tibbiy savollarga: foydalanuvchini shifokorga yo'naltir.
6. Markdown ishlatma — sof matn.`;
}

/**
 * Trim conversation history to last N messages to keep prompt size manageable.
 */
export function trimHistory<T>(messages: T[], keep: number = 12): T[] {
  if (messages.length <= keep) return messages;
  return messages.slice(-keep);
}
