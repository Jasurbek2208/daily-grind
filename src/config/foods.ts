import type { Food, FoodCategory } from '@/types';

/**
 * Food database with full macro information.
 * Values are per-serving (see `serving` field for portion size).
 * Approximate USDA / standard nutrition data.
 */
export const FOODS: Food[] = [
  // ── Meat & fish ──
  { id: 'egg',         name: "Tuxum",            serving: '1 ta',   protein: 6,  carbs: 0.4,  fat: 5,   kcal: 72,  emoji: '🥚', category: 'meat' },
  { id: 'egg_white',   name: "Tuxum oqsili",     serving: '1 ta',   protein: 4,  carbs: 0,    fat: 0,   kcal: 17,  emoji: '🥚', category: 'meat' },
  { id: 'chicken',     name: "Tovuq ko'kragi",   serving: '100g',   protein: 31, carbs: 0,    fat: 3.6, kcal: 165, emoji: '🍗', category: 'meat' },
  { id: 'chicken_thigh',name: "Tovuq qovurg'a",  serving: '100g',   protein: 24, carbs: 0,    fat: 9,   kcal: 175, emoji: '🍗', category: 'meat' },
  { id: 'beef',        name: "Mol go'shti",      serving: '100g',   protein: 26, carbs: 0,    fat: 11,  kcal: 217, emoji: '🥩', category: 'meat' },
  { id: 'lamb',        name: "Qo'y go'shti",     serving: '100g',   protein: 25, carbs: 0,    fat: 21,  kcal: 294, emoji: '🥩', category: 'meat' },
  { id: 'salmon',      name: 'Losos baliq',      serving: '100g',   protein: 25, carbs: 0,    fat: 13,  kcal: 206, emoji: '🐟', category: 'meat' },
  { id: 'tuna',        name: 'Tuna (konserva)',  serving: '100g',   protein: 28, carbs: 0,    fat: 1,   kcal: 125, emoji: '🐟', category: 'meat' },

  // ── Dairy ──
  { id: 'yogurt',      name: 'Qatiq',            serving: '100g',   protein: 10, carbs: 4,    fat: 5,   kcal: 100, emoji: '🥛', category: 'dairy' },
  { id: 'milk',        name: 'Sut',              serving: '200ml',  protein: 7,  carbs: 10,   fat: 7,   kcal: 120, emoji: '🥛', category: 'dairy' },
  { id: 'tvorog',      name: 'Tvorog',           serving: '100g',   protein: 18, carbs: 3,    fat: 2,   kcal: 98,  emoji: '🧀', category: 'dairy' },
  { id: 'cheese',      name: 'Pishloq',          serving: '100g',   protein: 25, carbs: 1,    fat: 27,  kcal: 350, emoji: '🧀', category: 'dairy' },

  // ── Plants & legumes ──
  { id: 'beans',       name: "Lobiya (pishgan)", serving: '100g',   protein: 9,  carbs: 21,   fat: 0.5, kcal: 127, emoji: '🫘', category: 'plant' },
  { id: 'lentil',      name: 'Yasmiq',           serving: '100g',   protein: 9,  carbs: 20,   fat: 0.4, kcal: 116, emoji: '🫘', category: 'plant' },
  { id: 'chickpea',    name: "No'xat",           serving: '100g',   protein: 9,  carbs: 27,   fat: 3,   kcal: 164, emoji: '🫘', category: 'plant' },
  { id: 'tofu',        name: 'Tofu',             serving: '100g',   protein: 8,  carbs: 2,    fat: 5,   kcal: 76,  emoji: '🍱', category: 'plant' },
  { id: 'peanut',      name: "Yer yong'oq",      serving: '50g',    protein: 13, carbs: 8,    fat: 24,  kcal: 284, emoji: '🥜', category: 'plant' },
  { id: 'almond',      name: 'Bodom',            serving: '30g',    protein: 6,  carbs: 6,    fat: 15,  kcal: 174, emoji: '🥜', category: 'plant' },

  // ── Grains ──
  { id: 'rice',        name: 'Guruch (pishgan)', serving: '200g',   protein: 5,  carbs: 56,   fat: 0.5, kcal: 260, emoji: '🍚', category: 'grain' },
  { id: 'bread',       name: 'Non (1 burda)',    serving: '30g',    protein: 3,  carbs: 14,   fat: 1,   kcal: 75,  emoji: '🍞', category: 'grain' },
  { id: 'oats',        name: 'Suli (quruq)',     serving: '50g',    protein: 7,  carbs: 33,   fat: 3.5, kcal: 190, emoji: '🌾', category: 'grain' },

  // ── Supplements ──
  { id: 'protein',     name: 'Protein (1 scoop)',serving: '30g',    protein: 25, carbs: 2,    fat: 1,   kcal: 120, emoji: '🥤', category: 'supplement' },
  { id: 'mass',        name: 'Mass gainer',      serving: '100g',   protein: 30, carbs: 50,   fat: 5,   kcal: 380, emoji: '💊', category: 'supplement' }
];

export const FOOD_MAP: Record<string, Food> = FOODS.reduce(
  (acc, food) => ({ ...acc, [food.id]: food }),
  {} as Record<string, Food>
);

export const FOOD_CATEGORIES: { id: FoodCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all',        label: 'Hammasi',    emoji: '🍽️' },
  { id: 'meat',       label: "Go'sht",     emoji: '🍗' },
  { id: 'dairy',      label: 'Sutli',      emoji: '🥛' },
  { id: 'plant',      label: 'O\'simlik',  emoji: '🫘' },
  { id: 'grain',      label: 'Don',        emoji: '🌾' },
  { id: 'supplement', label: 'Qo\'shimcha',emoji: '💊' }
];
