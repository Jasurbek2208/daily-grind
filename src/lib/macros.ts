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

/**
 * Estimate daily macro targets from the user profile.
 *
 * Calories use the Mifflin-St Jeor equation (the modern clinical standard),
 * which factors in weight, height AND age — far more accurate than the old
 * crude `weight × 30`. We use the gender-neutral form (average of the
 * male/female constants, ≈ −78) because the profile has no sex field, then
 * apply an activity factor and a goal-based adjustment.
 */
export function calculateMacroTargets(profile: UserProfile): MacroTargets {
  const weight = profile.weight;
  const height = profile.height || 170; // cm fallback
  const age = profile.age && profile.age > 0 ? profile.age : 30; // years fallback

  const protein = Math.round(weight * profile.settings.proteinMultiplier);

  // BMR (kcal/day), gender-neutral Mifflin-St Jeor
  const bmr = 10 * weight + 6.25 * height - 5 * age - 78;

  // Daily workout app → light/moderate activity baseline
  const ACTIVITY_FACTOR = 1.45;
  const maintenance = bmr * ACTIVITY_FACTOR;

  // Goal adjustment: deficit for fat loss, surplus for strength/mass
  const goalFactor =
    profile.goal === 'weight_loss' ? 0.82 :
    profile.goal === 'strength' ? 1.12 :
    profile.goal === 'endurance' ? 1.0 : 1.0;

  // Round to nearest 10 kcal; never recommend below a safe floor
  const kcal = Math.max(1200, Math.round((maintenance * goalFactor) / 10) * 10);

  const proteinKcal = protein * 4;
  const fat = Math.round((kcal * 0.25) / 9); // 25% of calories from fat
  const fatKcal = fat * 9;
  // Remaining calories go to carbs; clamp at 0 in case protein target is very high
  const carbs = Math.max(0, Math.round((kcal - proteinKcal - fatKcal) / 4));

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
