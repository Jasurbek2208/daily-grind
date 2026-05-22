import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { EXERCISES } from '@/config/exercises';

const SECTIONS = [
  { id: 'howto',    title: '📱 Ilovadan foydalanish' },
  { id: 'schedule', title: '📅 Tavsiya etilgan jadval' },
  { id: 'exercises',title: "📐 To'g'ri texnika" },
  { id: 'results',  title: '📈 Natijalar qachon ko\'rinadi?' },
  { id: 'faq',      title: '❓ FAQ' }
];

export function Guide() {
  const [open, setOpen] = useState<string | null>('howto');

  return (
    <ScreenContainer
      title="Qo'llanma"
      subtitle="Ilovani qanday ishlatish va eng yaxshi natijaga erishish"
    >
      {/* Intro */}
      <div
        className="card p-5"
        style={{
          background: 'linear-gradient(135deg, #0a1a0e, #071510)',
          borderColor: 'var(--primary)'
        }}
      >
        <div className="font-display text-2xl text-primary tracking-wider mb-2">
          DAILY GRIND
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          Bu ilova sizga har kuni doimiy mashq qilishda yordam beradi.
          Ekran oldida ko'p o'tiradiganlar uchun maxsus mo'ljallangan.
        </p>
      </div>

      {SECTIONS.map((s) => (
        <Accordion key={s.id} title={s.title} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)}>
          {renderSection(s.id)}
        </Accordion>
      ))}

      <div className="text-center text-xs text-faint pt-1">
        Step 11 — kengaytirilgan qo'llanma va video tutoriallar
      </div>
    </ScreenContainer>
  );
}

function Accordion({
  title,
  open,
  onToggle,
  children
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className="font-bold text-sm">{title}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-faint" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function renderSection(id: string) {
  if (id === 'howto') {
    return (
      <div className="space-y-3">
        {[
          ['1', "Bugun", "Mashqlarni bajaring. +1 tugmasini bosing yoki soni kiriting."],
          ['2', "Tarix", "O'tgan kunlar — qaysi kun ko'p qilingan, streak."],
          ['3', "Statistika", "Aqlli tahlil va batafsil grafiklar."],
          ['4', "Ovqat", "Kundalik protein iste'moli kuzatuvi."],
          ['5', "−1 tugmasi", "Xato qo'shganni qaytaring."]
        ].map(([n, title, desc]) => (
          <div key={n} className="flex gap-3">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
              style={{ background: 'var(--primary)', color: '#000' }}
            >
              {n}
            </div>
            <div>
              <b style={{ color: 'var(--text)' }}>{title}</b> — {desc}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'schedule') {
    const rows: [string, string][] = [
      ['Du, Chor, Ju', 'Otjimanie + Prisidanie + Press (asosiy 3 ta)'],
      ['Se, Pa',       'Prisidanie + Press + Burpee + Jumping Jack'],
      ['Shanba',       'Engil yurish 30 daqiqa yoki Lunge + Jumping Jack'],
      ['Yakshanba',    "Dam olish — to'liq yoki engil cho'zilish"]
    ];
    return (
      <div>
        <div
          className="rounded-xl p-3 mb-3"
          style={{ background: 'var(--dim)' }}
        >
          <b className="text-primary">💡 Eng yaxshi usul:</b> kun bo'yi bo'lib-bo'lib qiling.
          100 ta bir vaqtda emas — ertalab 30, tushda 30, kechqurun 40.
        </div>
        <div className="rounded-xl overflow-hidden" style={{ border: '1.5px solid var(--border)' }}>
          {rows.map(([day, what], i) => (
            <div
              key={i}
              className="grid grid-cols-[80px_1fr] text-xs"
              style={{ borderTop: i > 0 ? '1px solid var(--border)' : 'none' }}
            >
              <div className="p-2.5 font-bold" style={{ background: 'var(--dim)', color: 'var(--text-dim)' }}>
                {day}
              </div>
              <div className="p-2.5">{what}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'exercises') {
    return (
      <div className="space-y-3">
        {EXERCISES.map((ex) => (
          <div
            key={ex.id}
            className="rounded-xl p-3"
            style={{ background: 'var(--dim)', borderLeft: `3px solid ${ex.color}` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{ex.emoji}</span>
              <div>
                <div className="font-bold text-sm" style={{ color: 'var(--text)' }}>{ex.name}</div>
                <div className="text-[10px] text-faint">{ex.muscles} · {ex.target} {ex.unit || 'ta'}/kun</div>
              </div>
            </div>
            <ul className="space-y-1 text-xs">
              {ex.formTips.map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <span style={{ color: ex.color }}>•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'results') {
    const timeline: [string, string, string][] = [
      ['1–2 hafta',  '#666',    "Tana mashqqa o'rganadi. Qattiqlik kamayadi."],
      ['3–4 hafta',  '#22c55e', "Chidamlilik oshadi. Mashqlar osonroq."],
      ['6–8 hafta',  '#f59e0b', "Ko'zga ko'rinarli mushak tonirovkasi."],
      ['3 oy',       '#ef4444', "Sezilarli o'zgarish. Protein to'g'ri bo'lishi shart."],
      ['6 oy+',      '#8b5cf6', "Doimiy sog'lom odat. Yelka/bel og'riqlar yo'qoladi."]
    ];
    return (
      <div className="space-y-2">
        {timeline.map(([t, c, d]) => (
          <div key={t} className="flex gap-3 items-start">
            <div
              className="rounded-lg px-2 py-1 text-[10px] font-bold whitespace-nowrap shrink-0"
              style={{ background: `${c}22`, color: c, border: `1px solid ${c}44` }}
            >
              {t}
            </div>
            <div className="text-xs">{d}</div>
          </div>
        ))}
      </div>
    );
  }

  if (id === 'faq') {
    const qa: [string, string][] = [
      ['Bir kunda 100ta qila olmasam?', "Muammo emas. 50 ta bilan boshlang yoki +10 dan boshlang. Muhimi doimiylik."],
      ['Har kuni pushup qilsa bo\'ladimi?', "Pushup uchun kun oralatib qilish afzal — Du, Chor, Ju. Squat va press har kuni mumkin."],
      ['Ma\'lumotlarim yo\'qolmaydimi?', "Firebase'da bulutda saqlanadi. Telefoningizdan oching — hamma joyda bir xil ma'lumot ko'rasiz."],
      ['Internet bo\'lmasa ham ishlaydimi?', "Ha. Offline rejimda yozish davom etadi, internetga qaytganda avtomatik sinxronizatsiya bo'ladi."]
    ];
    return (
      <div className="space-y-2">
        {qa.map(([q, a]) => (
          <div key={q} className="p-3 rounded-xl" style={{ background: 'var(--dim)' }}>
            <div className="font-bold text-sm mb-1" style={{ color: 'var(--text)' }}>❓ {q}</div>
            <div className="text-xs">{a}</div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}
