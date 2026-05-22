import { useState, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';
import { FOODS, FOOD_CATEGORIES } from '@/config/foods';
import type { Food, FoodCategory } from '@/types';

interface Props {
  onPick: (food: Food, servings: number) => void;
  onAddCustom: () => void;
}

export function FoodPicker({ onPick, onAddCustom }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOODS.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (q && !f.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category]);

  return (
    <div className="card p-4">
      <div className="section-label mb-3">🍽️ Ovqat tanlash</div>

      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--text-faint)' }}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Qidirish..."
          className="input-base pl-10 h-11"
        />
      </div>

      {/* Categories */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1 scrollbar-hide">
        {FOOD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
            style={{
              background: category === cat.id ? 'var(--primary)' : 'var(--dim)',
              color: category === cat.id ? '#000' : 'var(--text-dim)',
              border: category === cat.id ? 'none' : '1.5px solid var(--border)'
            }}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Food grid */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {filtered.length === 0 ? (
          <div
            className="col-span-2 py-8 text-center text-sm"
            style={{ color: 'var(--text-faint)' }}
          >
            🤷 Topilmadi. "Maxsus ovqat" qo'shing.
          </div>
        ) : (
          filtered.map((food) => <FoodCard key={food.id} food={food} onPick={onPick} />)
        )}
      </div>

      {/* Custom add */}
      <button
        onClick={onAddCustom}
        className="w-full h-11 rounded-xl border-2 border-dashed text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        style={{ borderColor: 'var(--border)', color: 'var(--text-dim)' }}
      >
        <Plus size={16} /> Maxsus ovqat qo'shish
      </button>
    </div>
  );
}

function FoodCard({ food, onPick }: { food: Food; onPick: (food: Food, servings: number) => void }) {
  return (
    <button
      onClick={() => onPick(food, 1)}
      className="text-left rounded-xl p-2.5 active:scale-[0.97] transition-transform"
      style={{
        background: 'var(--dim)',
        border: '1.5px solid var(--border)'
      }}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-base shrink-0 leading-none">{food.emoji}</span>
        <span className="text-xs font-bold truncate flex-1">{food.name}</span>
      </div>
      <div className="flex items-baseline gap-0.5 mb-1">
        <span className="font-display text-lg leading-none" style={{ color: '#8b5cf6' }}>
          {food.protein}g
        </span>
        <span className="text-[10px] text-faint">P</span>
      </div>
      <div className="flex items-center gap-1.5 text-[9px]" style={{ color: 'var(--text-faint)' }}>
        <span>{food.kcal} kcal</span>
        <span>·</span>
        <span>{food.serving}</span>
      </div>
    </button>
  );
}
