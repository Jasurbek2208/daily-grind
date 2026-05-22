import type { Exercise, ExerciseId } from '@/types';

export const EXERCISES: Exercise[] = [
  {
    id: 'pushup',
    name: 'Otjimanie',
    emoji: '💪',
    target: 100,
    color: '#22c55e',
    muscles: "Ko'krak · Yelka · Qo'llar",
    description: "Ko'krak, yelka va qo'l muskullari uchun eng yaxshi mashq",
    keywords: ['otjimanie', 'pushup', 'push-up', 'push up', 'отжимание', 'qoltiq'],
    formTips: [
      "Qo'llar yelkadan bir oz keng bo'lsin",
      "Tana tepadan pastga to'g'ri chiziq bo'lsin (dumba ko'tarilmasin)",
      "Ko'krak yerga tegay deb tushsin, tirsaklar 45° burchak",
      "Nafas: pastga tushganda oling, ko'tarilganda chiqaring"
    ]
  },
  {
    id: 'squat',
    name: 'Prisidanie',
    emoji: '🦵',
    target: 100,
    color: '#ef4444',
    muscles: "Son · Dumba · Buzoq",
    description: "Pastki tana muskullari uchun asosiy mashq",
    keywords: ['prisidanie', 'squat', 'присидание', 'присед', "cho'kkalash"],
    formTips: [
      "Oyoqlar yelka kengligida, tizzalar barmoqlar yo'nalishida",
      "Orqa to'g'ri — oldinga egilmang",
      "Son yerga parallel kelgunicha o'tiring",
      "Ko'tarilganda tovonlarga bosing, barmoqlarga emas"
    ]
  },
  {
    id: 'situp',
    name: 'Press',
    emoji: '🔥',
    target: 100,
    color: '#f59e0b',
    muscles: "Qorin · Yon mushaklar",
    description: "Qorin mushaklarini mustahkamlash",
    keywords: ['press', 'situp', 'sit-up', 'crunch', 'qorin', 'пресс'],
    formTips: [
      "Tizzalar bukilgan, oyoqlar yerda mahkam tursin",
      "Qo'llar ko'krakda kesishtirilgan (bo'yin orqasida emas!)",
      "Faqat qorin mushagi bilan ko'taring, bo'yin bilan tortmang",
      "Sekin tushib keling — bu ham mashq"
    ]
  },
  {
    id: 'burpee',
    name: 'Burpee',
    emoji: '⚡',
    target: 20,
    color: '#8b5cf6',
    muscles: "Butun tana · Yurak-tomir",
    description: "Eng samarali to'liq tana mashqi",
    keywords: ['burpee', 'берпи'],
    formTips: [
      "Tik turing → cho'kishib yoting → push-up qiling → oyoqlarni torting → sakrang",
      "Har bir bosqichda to'liq harakat qiling",
      "Agar qiyin bo'lsa, sakrash qismini o'tkazib keting",
      "1 ta burpee = taxminan 5 oddiy mashqqa teng"
    ]
  },
  {
    id: 'jumpjack',
    name: 'Jumping Jack',
    emoji: '🎯',
    target: 60,
    color: '#0ea5e9',
    muscles: "Isitish · Chidamlilik",
    description: "Mukammal isitish mashqi",
    keywords: ['jumping jack', 'jumpjack', 'isitish', 'прыжки'],
    formTips: [
      "Sakraganda oyoqlar keng ochilsin, qo'llar bosh ustida qo'shilsin",
      "Qo'nishda tizzalar bir oz bukilgan bo'lsin",
      "Bir xil ritmda bajaring",
      "Isitish uchun mashqdan oldin ham qiling"
    ]
  },
  {
    id: 'lunge',
    name: 'Lunge',
    emoji: '🦶',
    target: 40,
    color: '#ec4899',
    muscles: "Son · Dumba · Muvozanat",
    description: "Muvozanat va kuch uchun",
    keywords: ['lunge', 'выпад'],
    formTips: [
      "Bir oyoq oldinga katta qadam tashlang",
      "Old tizza 90° burchak, yer bilan parallel",
      "Orqa tizza yerga tegmaydi — to'xting biroz yuqorida",
      "40 = 20 ta har oyoqdan"
    ]
  },
  {
    id: 'plank',
    name: 'Plank',
    emoji: '⏳',
    target: 60,
    unit: 'sek',
    color: '#14b8a6',
    muscles: "Yadro (core) · Bel · Yelka",
    description: "Statik mashq — yadro kuchini oshiradi",
    keywords: ['plank', 'planka', 'планка'],
    formTips: [
      "Tirsak va oyoq uchi yerda, tana to'g'ri chiziq",
      "Dumba ko'tarilmasin, qorin mushaki qisilib tursin",
      "Nafas tekis va chuqur bo'lsin",
      "Boshida 20-30 sek qiling, asta-sekin oshiring"
    ]
  }
];

/** Default active exercises for new users — all 7 */
export const DEFAULT_ACTIVE: ExerciseId[] = [
  'pushup', 'squat', 'situp', 'burpee', 'jumpjack', 'lunge', 'plank'
];

/** Get exercise by id, with safe fallback */
export function getExercise(id: ExerciseId): Exercise {
  const found = EXERCISES.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown exercise: ${id}`);
  return found;
}

/** Map of exercise IDs to definitions for O(1) lookup */
export const EXERCISE_MAP: Record<ExerciseId, Exercise> = EXERCISES.reduce(
  (acc, ex) => ({ ...acc, [ex.id]: ex }),
  {} as Record<ExerciseId, Exercise>
);
