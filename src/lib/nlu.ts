import { EXERCISES } from '@/config/exercises';
import { FOODS } from '@/config/foods';
import type { ExerciseId, NLUIntent } from '@/types';

/**
 * Lightweight rule-based intent classifier.
 * Handles common commands locally without calling the AI (faster + free).
 * Falls through to `unknown` for anything else (caller sends to AI).
 */

const NUMBER_RE = /\b(\d+)\b/g;

const TIMEFRAME_MAP: Array<{ keywords: string[]; value: 'today' | 'yesterday' | 'week' | 'month' }> = [
  { keywords: ['bugun'], value: 'today' },
  { keywords: ['kecha'], value: 'yesterday' },
  { keywords: ['hafta', 'haftada'], value: 'week' },
  { keywords: ['oy', 'oyda'], value: 'month' }
];

const FORM_KEYWORDS = ['texnika', 'qanday qil', "to'g'ri", 'qilib', 'shakl', 'bajarish'];
const PROGRESS_KEYWORDS = ['statistika', 'qancha', 'natija', 'ko\'rsat', 'rivojlanish', 'progres', 'streak'];
const ADVICE_KEYWORDS = ['maslahat', 'yordam', 'qanaqa qil', 'tavsiya'];
const SMALL_TALK = ['salom', 'rahmat', 'hello', 'hi', 'assalom', 'xayr', 'bay', 'tushundim'];

export function classifyIntent(text: string): NLUIntent {
  const lower = text.toLowerCase().trim();
  if (!lower) return { type: 'unknown' };

  // Small talk
  if (lower.length < 25 && SMALL_TALK.some((w) => lower.includes(w))) {
    return { type: 'small_talk', confidence: 0.9 };
  }

  const numbers = [...lower.matchAll(NUMBER_RE)].map((m) => parseInt(m[1]!));
  const timeframe = TIMEFRAME_MAP.find((tf) => tf.keywords.some((k) => lower.includes(k)))?.value;

  // Exercise match
  const exercise = matchExercise(lower);
  const food = matchFood(lower);

  // log_exercise: number + exercise (e.g. "20 ta otjimaniya qildim", "30 pushup")
  if (exercise && numbers.length > 0 && numbers[0]! > 0 && numbers[0]! <= 500) {
    return {
      type: 'log_exercise',
      entities: { exerciseId: exercise as ExerciseId, count: numbers[0] },
      confidence: 0.9
    };
  }

  // log_food: number + g/gram + food OR number + food keyword
  if (food && numbers.length > 0) {
    const grams = numbers[0]!;
    if (grams > 0 && grams <= 2000) {
      return {
        type: 'log_food',
        entities: { foodId: food, grams },
        confidence: 0.85
      };
    }
  }

  // ask_form: contains exercise + form keywords
  if (exercise && FORM_KEYWORDS.some((k) => lower.includes(k))) {
    return {
      type: 'ask_form',
      entities: { exerciseId: exercise as ExerciseId },
      confidence: 0.8
    };
  }

  // ask_progress
  if (PROGRESS_KEYWORDS.some((k) => lower.includes(k))) {
    return {
      type: 'ask_progress',
      entities: timeframe ? { timeframe } : undefined,
      confidence: 0.75
    };
  }

  // ask_advice
  if (ADVICE_KEYWORDS.some((k) => lower.includes(k))) {
    return { type: 'ask_advice', confidence: 0.7 };
  }

  return { type: 'unknown' };
}

/** Match an exercise by its keywords */
function matchExercise(text: string): string | null {
  for (const ex of EXERCISES) {
    for (const kw of ex.keywords) {
      if (text.includes(kw.toLowerCase())) {
        return ex.id;
      }
    }
  }
  return null;
}

/** Match a food by name */
function matchFood(text: string): string | null {
  for (const food of FOODS) {
    const name = food.name.toLowerCase();
    // Check if any meaningful word from the food name appears
    const words = name.split(/[\s,()]+/).filter((w) => w.length > 3);
    if (words.some((w) => text.includes(w))) {
      return food.id;
    }
  }
  return null;
}
