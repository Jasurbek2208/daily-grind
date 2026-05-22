import { subDays } from 'date-fns';
import { EXERCISES } from '@/config/exercises';
import type { DayLog, Insight, UserProfile } from '@/types';
import {
  calculateStreak,
  calculateExerciseStats,
  totalRepsForDay,
  dayOfWeekDistribution
} from './stats';
import { toDateKey, fullDay, lastNDays } from './dates';

/**
 * Generate prioritized insights from the user's logs.
 * Returns sorted (highest priority first).
 */
export function generateInsights(
  logs: Record<string, DayLog>,
  _profile: UserProfile
): Insight[] {
  const insights: Insight[] = [];
  const dates = Object.keys(logs).sort();

  if (dates.length === 0) {
    return [
      {
        id: 'welcome',
        icon: '💪',
        title: 'Boshlash vaqti',
        body: "Hali ma'lumot yo'q. Bugun birinchi mashqni boshlang!",
        priority: 100,
        tone: 'neutral'
      }
    ];
  }

  // ── Best / worst exercise by completion rate ──
  const exRates = EXERCISES.map((ex) => {
    const stats = calculateExerciseStats(logs, ex.id);
    const rate = stats.daysActive > 0 ? stats.daysCompleted / stats.daysActive : 0;
    return { ex, stats, rate };
  }).filter((e) => e.stats.daysActive > 0);

  const sorted = [...exRates].sort((a, b) => b.rate - a.rate);

  if (sorted.length > 0) {
    const best = sorted[0]!;
    insights.push({
      id: 'best_exercise',
      icon: best.ex.emoji,
      title: 'Eng kuchli mashqingiz',
      body: `**${best.ex.name}** — ${Math.round(best.rate * 100)}% muvaffaqiyat`,
      priority: 80,
      tone: 'positive'
    });

    const worst = sorted[sorted.length - 1]!;
    if (sorted.length > 1 && worst.rate < 0.7 && worst.ex.id !== best.ex.id) {
      insights.push({
        id: 'worst_exercise',
        icon: '⚠️',
        title: "E'tibor bering",
        body: `**${worst.ex.name}** ko'proq mashq talab qiladi (${Math.round(worst.rate * 100)}%)`,
        priority: 70,
        tone: 'warning'
      });
    }
  }

  // ── Weekly trend (this week vs last week) ──
  const last7 = lastNDays(7);
  const prev7 = Array.from({ length: 7 }, (_, i) => toDateKey(subDays(new Date(), i + 7)));
  const thisWk = last7.reduce((s, d) => s + totalRepsForDay(logs[d]), 0);
  const prevWk = prev7.reduce((s, d) => s + totalRepsForDay(logs[d]), 0);

  if (prevWk > 0) {
    const change = Math.round(((thisWk - prevWk) / prevWk) * 100);
    if (change >= 10) {
      insights.push({
        id: 'trend_up',
        icon: '📈',
        title: "Ko'tarilish trendi",
        body: `O'tgan haftaga nisbatan **+${change}%** ko'proq mashq! Zo'r ish!`,
        priority: 75,
        tone: 'positive'
      });
    } else if (change <= -10) {
      insights.push({
        id: 'trend_down',
        icon: '📉',
        title: 'Pasayish',
        body: `O'tgan haftaga nisbatan **${change}%** kam. Biroz ko'proq harakat kerak.`,
        priority: 65,
        tone: 'warning'
      });
    } else {
      insights.push({
        id: 'trend_stable',
        icon: '📊',
        title: 'Barqaror sur\'at',
        body: `O'tgan hafta bilan deyarli bir xil sur'at — yaxshi davom etmoqdasiz.`,
        priority: 40,
        tone: 'neutral'
      });
    }
  }

  // ── Streak ──
  const streak = calculateStreak(logs);
  if (streak >= 14) {
    insights.push({
      id: 'streak_big',
      icon: '🏆',
      title: 'Ajoyib streak',
      body: `**${streak} kunlik** streak! Siz haqiqiy g'olibsiz.`,
      priority: 95,
      tone: 'celebrate'
    });
  } else if (streak >= 7) {
    insights.push({
      id: 'streak_med',
      icon: '🔥',
      title: 'Bir hafta streak',
      body: `**${streak} kunlik** streak — qoyilman! Davom eting!`,
      priority: 85,
      tone: 'celebrate'
    });
  } else if (streak >= 3) {
    insights.push({
      id: 'streak_small',
      icon: '🔥',
      title: 'Streak',
      body: `**${streak} kunlik** streak — boshlangan yo'lda davom eting!`,
      priority: 60,
      tone: 'positive'
    });
  }

  // ── Best day of week ──
  const { bestDow, counts, averages } = dayOfWeekDistribution(logs);
  if ((counts[bestDow] ?? 0) > 1 && (averages[bestDow] ?? 0) > 0) {
    const tempDate = new Date();
    // Move tempDate to the bestDow this week
    tempDate.setDate(tempDate.getDate() - tempDate.getDay() + bestDow);
    insights.push({
      id: 'best_dow',
      icon: '📅',
      title: 'Eng faol kun',
      body: `**${fullDay(tempDate)}** kunlari ko'proq mashq qilasiz`,
      priority: 45,
      tone: 'neutral'
    });
  }

  // ── Milestone (weeks of consistent training) ──
  const completedDays = Object.values(logs).filter(
    (l) => totalRepsForDay(l) > 0
  ).length;
  const weeks = Math.floor(completedDays / 7);
  const nextMilestone = [2, 4, 8, 12, 24, 52].find((w) => w > weeks);
  if (nextMilestone) {
    const weeksLeft = nextMilestone - weeks;
    insights.push({
      id: 'next_milestone',
      icon: '🎯',
      title: 'Keyingi milestone',
      body: `**${nextMilestone}-hafta** milestone ga taxminan **${weeksLeft} hafta** qoldi`,
      priority: 30,
      tone: 'neutral'
    });
  }

  return insights.sort((a, b) => b.priority - a.priority);
}
