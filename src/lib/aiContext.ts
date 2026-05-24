import { EXERCISE_MAP, EXERCISES } from '@/config/exercises';
import { calculateMacroTargets, sumMacros } from '@/lib/macros';
import type { DayLog, UserProfile } from '@/types';
import i18n from './i18n';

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

const GOAL_LABELS: Record<'en' | 'uz' | 'ru', Record<UserProfile['goal'], string>> = {
  en: {
    general: 'general fitness',
    strength: 'strength & muscle',
    endurance: 'endurance',
    weight_loss: 'weight loss'
  },
  uz: {
    general: 'umumiy salomatlik',
    strength: 'kuch va massa',
    endurance: 'chidamlilik',
    weight_loss: 'ozish'
  },
  ru: {
    general: 'общее здоровье',
    strength: 'сила и масса',
    endurance: 'выносливость',
    weight_loss: 'похудение'
  }
};

const EXERCISE_NAMES: Record<'en' | 'uz' | 'ru', Record<string, string>> = {
  en: {
    pushup: 'Push-up', squat: 'Squat', situp: 'Sit-up',
    burpee: 'Burpee', jumpjack: 'Jumping Jack', lunge: 'Lunge', plank: 'Plank'
  },
  uz: {
    pushup: 'Push-up', squat: 'Squat', situp: 'Sit-up',
    burpee: 'Burpee', jumpjack: 'Jumping Jack', lunge: 'Lunge', plank: 'Plank'
  },
  ru: {
    pushup: 'Отжимание', squat: 'Приседание', situp: 'Скручивание',
    burpee: 'Бёрпи', jumpjack: 'Прыжки', lunge: 'Выпад', plank: 'Планка'
  }
};

function getLangCode(): 'en' | 'uz' | 'ru' {
  const lang = (i18n.language ?? 'en').split('-')[0];
  return (['en', 'uz', 'ru'] as const).includes(lang as 'en' | 'uz' | 'ru')
    ? (lang as 'en' | 'uz' | 'ru')
    : 'en';
}

function buildEnglishPrompt(input: AiContextInput): string {
  const { profile, todayLog, stats } = input;
  const macros = sumMacros(todayLog?.foodEntries);
  const targets = calculateMacroTargets(profile);
  const names = EXERCISE_NAMES.en;

  const mainExercises = (['pushup', 'squat', 'situp'] as const)
    .map((id) => {
      const ex = EXERCISE_MAP[id];
      const done = todayLog?.exercises?.[id] ?? 0;
      return `${names[id]}: ${done}/${ex.target}`;
    })
    .join(', ');

  return `You are the personal AI coach for the "Daily Grind" workout app.

USER:
- Name: ${profile.displayName}
- Body: ${profile.weight}kg, ${profile.height}cm${profile.age ? `, ${profile.age} years old` : ''}
- Goal: ${GOAL_LABELS.en[profile.goal]}
- Protein target: ${targets.protein}g/day (${profile.settings.proteinMultiplier}x bodyweight)

TODAY:
- Exercises: ${mainExercises}
- Protein: ${Math.round(macros.protein)}g / ${targets.protein}g
- Calories: ${Math.round(macros.kcal)} / ${targets.kcal}

OVERALL STATS:
- Current streak: ${stats.currentStreak} days
- Best streak: ${stats.bestStreak} days
- Total: ${stats.totalReps} reps, ${stats.completedDays} completed days

AVAILABLE EXERCISES: ${EXERCISES.map((e) => `${names[e.id]} (target ${e.target})`).join(', ')}

RULES:
1. Respond in English by default (match the user's language if they write in Uzbek or Russian).
2. Be concise — 2-4 sentences is plenty. Expand only when explicitly asked.
3. Friendly and motivating, but honest. No empty flattery.
4. Use concrete numbers and actionable advice.
5. For medical health questions: redirect the user to a doctor.
6. No markdown — plain text only.`;
}

function buildUzbekPrompt(input: AiContextInput): string {
  const { profile, todayLog, stats } = input;
  const macros = sumMacros(todayLog?.foodEntries);
  const targets = calculateMacroTargets(profile);
  const names = EXERCISE_NAMES.uz;

  const mainExercises = (['pushup', 'squat', 'situp'] as const)
    .map((id) => {
      const ex = EXERCISE_MAP[id];
      const done = todayLog?.exercises?.[id] ?? 0;
      return `${names[id]}: ${done}/${ex.target}`;
    })
    .join(', ');

  return `Sen "Daily Grind" mashq ilovasining shaxsiy AI murabbiyisan.

FOYDALANUVCHI:
- Ism: ${profile.displayName}
- Tana: ${profile.weight}kg, ${profile.height}sm${profile.age ? `, ${profile.age} yosh` : ''}
- Maqsad: ${GOAL_LABELS.uz[profile.goal]}
- Protein maqsadi: ${targets.protein}g/kun (${profile.settings.proteinMultiplier}x og'irlik)

BUGUNGI HOLATI:
- Mashqlar: ${mainExercises}
- Protein: ${Math.round(macros.protein)}g / ${targets.protein}g
- Kaloriya: ${Math.round(macros.kcal)} / ${targets.kcal}

UMUMIY STATISTIKA:
- Joriy streak: ${stats.currentStreak} kun
- Eng yaxshi streak: ${stats.bestStreak} kun
- Jami: ${stats.totalReps} ta mashq, ${stats.completedDays} ta tugatilgan kun

MAVJUD MASHQLAR: ${EXERCISES.map((e) => `${names[e.id]} (maqsad ${e.target})`).join(', ')}

QOIDALAR:
1. O'zbek tilida javob ber (foydalanuvchi rus yoki ingliz tilida yozsa, o'sha tilda).
2. Qisqa va aniq bo'l — 2-4 jumla yetarli. Faqat batafsil so'rasa uzayt.
3. Do'stona, motivatsion, lekin haqiqatchi. Yolg'on maqtov yo'q.
4. Aniq raqamlar va amaliy maslahatlar ber.
5. Salomatlik haqidagi tibbiy savollarga: foydalanuvchini shifokorga yo'naltir.
6. Markdown ishlatma — sof matn.`;
}

function buildRussianPrompt(input: AiContextInput): string {
  const { profile, todayLog, stats } = input;
  const macros = sumMacros(todayLog?.foodEntries);
  const targets = calculateMacroTargets(profile);
  const names = EXERCISE_NAMES.ru;

  const mainExercises = (['pushup', 'squat', 'situp'] as const)
    .map((id) => {
      const ex = EXERCISE_MAP[id];
      const done = todayLog?.exercises?.[id] ?? 0;
      return `${names[id]}: ${done}/${ex.target}`;
    })
    .join(', ');

  return `Ты — персональный ИИ-тренер приложения "Daily Grind".

ПОЛЬЗОВАТЕЛЬ:
- Имя: ${profile.displayName}
- Тело: ${profile.weight}кг, ${profile.height}см${profile.age ? `, ${profile.age} лет` : ''}
- Цель: ${GOAL_LABELS.ru[profile.goal]}
- Норма белка: ${targets.protein}г/день (${profile.settings.proteinMultiplier}x от веса)

СЕГОДНЯ:
- Упражнения: ${mainExercises}
- Белок: ${Math.round(macros.protein)}г / ${targets.protein}г
- Калории: ${Math.round(macros.kcal)} / ${targets.kcal}

ОБЩАЯ СТАТИСТИКА:
- Текущая серия: ${stats.currentStreak} дн.
- Рекорд серии: ${stats.bestStreak} дн.
- Всего: ${stats.totalReps} повторений, ${stats.completedDays} завершённых дней

ДОСТУПНЫЕ УПРАЖНЕНИЯ: ${EXERCISES.map((e) => `${names[e.id]} (цель ${e.target})`).join(', ')}

ПРАВИЛА:
1. Отвечай по умолчанию на русском (если пользователь пишет на узбекском или английском — переходи на этот язык).
2. Будь кратким — 2-4 предложений достаточно. Расширяй ответ только при явной просьбе.
3. Дружелюбно и мотивирующе, но честно. Никакой пустой лести.
4. Используй конкретные цифры и практичные советы.
5. По медицинским вопросам направляй к врачу.
6. Не используй markdown — только обычный текст.`;
}

/**
 * Build a concise system prompt with the user's current state, in the active app language.
 * Kept under ~500 tokens to minimize cost.
 */
export function buildSystemPrompt(input: AiContextInput): string {
  const lang = getLangCode();
  switch (lang) {
    case 'uz': return buildUzbekPrompt(input);
    case 'ru': return buildRussianPrompt(input);
    default:   return buildEnglishPrompt(input);
  }
}

/**
 * Trim conversation history to last N messages to keep prompt size manageable.
 */
export function trimHistory<T>(messages: T[], keep: number = 12): T[] {
  if (messages.length <= keep) return messages;
  return messages.slice(-keep);
}
