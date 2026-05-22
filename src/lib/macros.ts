import type { DayLog, Food, FoodEntry, UserProfile } from '@/types';

export interface MacroTotals {
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
}

export interface MacroTargets {
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
}

/** Sum macros across all food entries in a day */
export function sumMacros(entries: FoodEntry[] | undefined): MacroTotals {
  if (!entries || entries.length === 0) {
    return { protein: 0, carbs: 0, fat: 0, kcal: 0 };
  }
  return entries.reduce(
    (acc, e) => ({
      protein: acc.protein + (e.protein || 0),
      carbs: acc.carbs + (e.carbs || 0),
      fat: acc.fat + (e.fat || 0),
      kcal: acc.kcal + (e.kcal || 0)
    }),
    { protein: 0, carbs: 0, fat: 0, kcal: 0 }
  );
}

/** Approximate daily macro targets from user profile */
export function calculateMacroTargets(profile: UserProfile): MacroTargets {
  const weight = profile.weight;
  const protein = Math.round(weight * profile.settings.proteinMultiplier);

  // Rough TDEE estimate: weight × 30 kcal (sedentary-light active baseline)
  // Adjusts up/down depending on goal
  const goalMultiplier =
    profile.goal === 'weight_loss' ? 26 :
    profile.goal === 'strength' ? 33 :
    profile.goal === 'endurance' ? 32 : 30;

  const kcal = Math.round(weight * goalMultiplier);
  const proteinKcal = protein * 4;
  const fat = Math.round((kcal * 0.25) / 9); // 25% of calories from fat
  const fatKcal = fat * 9;
  const carbs = Math.round((kcal - proteinKcal - fatKcal) / 4);

  return { protein, carbs, fat, kcal };
}

/** Create a FoodEntry from a Food + servings */
export function entryFromFood(
  food: Food,
  servings: number,
  id: string,
  timestamp: number
): FoodEntry {
  return {
    id,
    foodId: food.id,
    name: food.name,
    servings,
    protein: round(food.protein * servings, 1),
    carbs: round(food.carbs * servings, 1),
    fat: round(food.fat * servings, 1),
    kcal: Math.round(food.kcal * servings),
    emoji: food.emoji,
    timestamp
  };
}

/** Round to N decimal places */
function round(n: number, places = 1): number {
  const m = Math.pow(10, places);
  return Math.round(n * m) / m;
}

/** Get today's protein (computed from entries) */
export function todayProtein(log: DayLog | null): number {
  return sumMacros(log?.foodEntries).protein;
}
