import type { Food, FoodCategory } from '@/types';
import type { TFunction } from 'i18next';

/**
 * Food database with full macro information.
 * Values are per-serving (see `serving` field for portion size).
 * Approximate USDA / standard nutrition data.
 * NOTE: `name` here is the English default. Use `getFoodName(t, id)` to get translated names.
 */
export const FOODS: Food[] = [
  // ── Meat & fish ──
  { id: 'egg',         name: 'Egg',              serving: '1 piece', protein: 6,  carbs: 0.4, fat: 5,   kcal: 72,  emoji: '🥚', category: 'meat' },
  { id: 'egg_white',   name: 'Egg white',        serving: '1 piece', protein: 4,  carbs: 0,   fat: 0,   kcal: 17,  emoji: '🥚', category: 'meat' },
  { id: 'chicken',     name: 'Chicken breast',   serving: '100g',    protein: 31, carbs: 0,   fat: 3.6, kcal: 165, emoji: '🍗', category: 'meat' },
  { id: 'chicken_thigh',name: 'Chicken thigh',   serving: '100g',    protein: 24, carbs: 0,   fat: 9,   kcal: 175, emoji: '🍗', category: 'meat' },
  { id: 'beef',        name: 'Beef',             serving: '100g',    protein: 26, carbs: 0,   fat: 11,  kcal: 217, emoji: '🥩', category: 'meat' },
  { id: 'lamb',        name: 'Lamb',             serving: '100g',    protein: 25, carbs: 0,   fat: 21,  kcal: 294, emoji: '🥩', category: 'meat' },
  { id: 'salmon',      name: 'Salmon',           serving: '100g',    protein: 25, carbs: 0,   fat: 13,  kcal: 206, emoji: '🐟', category: 'meat' },
  { id: 'tuna',        name: 'Tuna (canned)',    serving: '100g',    protein: 28, carbs: 0,   fat: 1,   kcal: 125, emoji: '🐟', category: 'meat' },

  // ── Dairy ──
  { id: 'yogurt',      name: 'Yogurt',           serving: '100g',    protein: 10, carbs: 4,   fat: 5,   kcal: 100, emoji: '🥛', category: 'dairy' },
  { id: 'milk',        name: 'Milk',             serving: '200ml',   protein: 7,  carbs: 10,  fat: 7,   kcal: 120, emoji: '🥛', category: 'dairy' },
  { id: 'tvorog',      name: 'Cottage cheese',   serving: '100g',    protein: 18, carbs: 3,   fat: 2,   kcal: 98,  emoji: '🧀', category: 'dairy' },
  { id: 'cheese',      name: 'Cheese',           serving: '100g',    protein: 25, carbs: 1,   fat: 27,  kcal: 350, emoji: '🧀', category: 'dairy' },

  // ── Plants & legumes ──
  { id: 'beans',       name: 'Beans (cooked)',   serving: '100g',    protein: 9,  carbs: 21,  fat: 0.5, kcal: 127, emoji: '🫘', category: 'plant' },
  { id: 'lentil',      name: 'Lentils',          serving: '100g',    protein: 9,  carbs: 20,  fat: 0.4, kcal: 116, emoji: '🫘', category: 'plant' },
  { id: 'chickpea',    name: 'Chickpeas',        serving: '100g',    protein: 9,  carbs: 27,  fat: 3,   kcal: 164, emoji: '🫘', category: 'plant' },
  { id: 'tofu',        name: 'Tofu',             serving: '100g',    protein: 8,  carbs: 2,   fat: 5,   kcal: 76,  emoji: '🍱', category: 'plant' },
  { id: 'peanut',      name: 'Peanuts',          serving: '50g',     protein: 13, carbs: 8,   fat: 24,  kcal: 284, emoji: '🥜', category: 'plant' },
  { id: 'almond',      name: 'Almonds',          serving: '30g',     protein: 6,  carbs: 6,   fat: 15,  kcal: 174, emoji: '🥜', category: 'plant' },

  // ── Grains ──
  { id: 'rice',        name: 'Rice (cooked)',    serving: '200g',    protein: 5,  carbs: 56,  fat: 0.5, kcal: 260, emoji: '🍚', category: 'grain' },
  { id: 'bread',       name: 'Bread (1 slice)',  serving: '30g',     protein: 3,  carbs: 14,  fat: 1,   kcal: 75,  emoji: '🍞', category: 'grain' },
  { id: 'oats',        name: 'Oats (dry)',       serving: '50g',     protein: 7,  carbs: 33,  fat: 3.5, kcal: 190, emoji: '🌾', category: 'grain' },

  // ── Supplements ──
  { id: 'protein',     name: 'Protein (1 scoop)',serving: '30g',     protein: 25, carbs: 2,   fat: 1,   kcal: 120, emoji: '🥤', category: 'supplement' },
  { id: 'mass',        name: 'Mass gainer',      serving: '100g',    protein: 30, carbs: 50,  fat: 5,   kcal: 380, emoji: '💊', category: 'supplement' }
];

export const FOOD_MAP: Record<string, Food> = FOODS.reduce(
  (acc, food) => ({ ...acc, [food.id]: food }),
  {} as Record<string, Food>
);

/** Map of food serving strings → translation keys for the few common patterns */
const SERVING_KEYS: Record<string, string> = {
  '1 piece': 'food.servings.piece_1',
  '100g': 'food.servings.g_100',
  '50g': 'food.servings.g_50',
  '30g': 'food.servings.g_30',
  '200g': 'food.servings.g_200',
  '200ml': 'food.servings.ml_200'
};

// ─────────────────────────────────────────
// i18n helpers
// ─────────────────────────────────────────

export function getFoodName(t: TFunction, id: string): string {
  return t(`food.names.${id}`, { defaultValue: FOOD_MAP[id]?.name ?? id });
}

export function getFoodServing(t: TFunction, food: Food): string {
  const key = SERVING_KEYS[food.serving];
  return key ? t(key) : food.serving;
}

export function getFoodCategoryLabel(t: TFunction, cat: FoodCategory | 'all'): string {
  return t(`nutrition.categories.${cat}`);
}

export const FOOD_CATEGORY_IDS: { id: FoodCategory | 'all'; emoji: string }[] = [
  { id: 'all',        emoji: '🍽️' },
  { id: 'meat',       emoji: '🍗' },
  { id: 'dairy',      emoji: '🥛' },
  { id: 'plant',      emoji: '🫘' },
  { id: 'grain',      emoji: '🌾' },
  { id: 'supplement', emoji: '💊' }
];

/** @deprecated use FOOD_CATEGORY_IDS + getFoodCategoryLabel for translations */
export const FOOD_CATEGORIES: { id: FoodCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all',        label: 'All',         emoji: '🍽️' },
  { id: 'meat',       label: 'Meat',        emoji: '🍗' },
  { id: 'dairy',      label: 'Dairy',       emoji: '🥛' },
  { id: 'plant',      label: 'Plant',       emoji: '🫘' },
  { id: 'grain',      label: 'Grains',      emoji: '🌾' },
  { id: 'supplement', label: 'Supplements', emoji: '💊' }
];
