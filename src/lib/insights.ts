import { subDays } from 'date-fns';
import { EXERCISES, getExerciseName } from '@/config/exercises';
import type { DayLog, Insight, UserProfile } from '@/types';
import {
  calculateStreak,
  calculateExerciseStats,
  totalRepsForDay,
  dayOfWeekDistribution
} from './stats';
import { calculateNutritionStats } from './nutritionStats';
import { calculateMacroTargets } from './macros';
import { toDateKey, fullDay, lastNDays } from './dates';
import i18n from './i18n';

/**
 * Generate prioritized insights from the user's logs.
 * Returns sorted (highest priority first).
 */
export function generateInsights(
  logs: Record<string, DayLog>,
  profile: UserProfile
): Insight[] {
  const t = i18n.t.bind(i18n);
  const insights: Insight[] = [];
  const dates = Object.keys(logs).sort();

  if (dates.length === 0) {
    return [
      {
        id: 'welcome',
        icon: '💪',
        title: t('stats.insights.welcome.title'),
        body: t('stats.insights.welcome.body'),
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
      title: t('stats.insights.bestExercise.title'),
      body: t('stats.insights.bestExercise.body', {
        name: getExerciseName(t, best.ex.id),
        rate: Math.round(best.rate * 100)
      }),
      priority: 80,
      tone: 'positive'
    });

    const worst = sorted[sorted.length - 1]!;
    if (sorted.length > 1 && worst.rate < 0.7 && worst.ex.id !== best.ex.id) {
      insights.push({
        id: 'worst_exercise',
        icon: '⚠️',
        title: t('stats.insights.worstExercise.title'),
        body: t('stats.insights.worstExercise.body', {
          name: getExerciseName(t, worst.ex.id),
          rate: Math.round(worst.rate * 100)
        }),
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
        title: t('stats.insights.trendUp.title'),
        body: t('stats.insights.trendUp.body', { change }),
        priority: 75,
        tone: 'positive'
      });
    } else if (change <= -10) {
      insights.push({
        id: 'trend_down',
        icon: '📉',
        title: t('stats.insights.trendDown.title'),
        body: t('stats.insights.trendDown.body', { change }),
        priority: 65,
        tone: 'warning'
      });
    } else {
      insights.push({
        id: 'trend_stable',
        icon: '📊',
        title: t('stats.insights.trendStable.title'),
        body: t('stats.insights.trendStable.body'),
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
      title: t('stats.insights.streakBig.title'),
      body: t('stats.insights.streakBig.body', { streak }),
      priority: 95,
      tone: 'celebrate'
    });
  } else if (streak >= 7) {
    insights.push({
      id: 'streak_med',
      icon: '🔥',
      title: t('stats.insights.streakMed.title'),
      body: t('stats.insights.streakMed.body', { streak }),
      priority: 85,
      tone: 'celebrate'
    });
  } else if (streak >= 3) {
    insights.push({
      id: 'streak_small',
      icon: '🔥',
      title: t('stats.insights.streakSmall.title'),
      body: t('stats.insights.streakSmall.body', { streak }),
      priority: 60,
      tone: 'positive'
    });
  }

  // ── Nutrition + training combined ──
  const targetProtein = calculateMacroTargets(profile).protein;
  const nut = calculateNutritionStats(logs, targetProtein);
  if (nut.daysLogged >= 3) {
    if (nut.perfectDays >= 3) {
      insights.push({
        id: 'perfect_days',
        icon: '🌟',
        title: t('stats.insights.perfectDays.title'),
        body: t('stats.insights.perfectDays.body', { count: nut.perfectDays }),
        priority: 78,
        tone: 'celebrate'
      });
    } else if (nut.proteinMetRate >= 0.6) {
      insights.push({
        id: 'protein_good',
        icon: '🥩',
        title: t('stats.insights.proteinGood.title'),
        body: t('stats.insights.proteinGood.body', { rate: Math.round(nut.proteinMetRate * 100) }),
        priority: 55,
        tone: 'positive'
      });
    } else if (nut.avgProtein > 0) {
      insights.push({
        id: 'protein_low',
        icon: '🍗',
        title: t('stats.insights.proteinLow.title'),
        body: t('stats.insights.proteinLow.body', {
          avg: nut.avgProtein,
          target: targetProtein
        }),
        priority: 52,
        tone: 'warning'
      });
    }
  }

  // ── Best day of week ──
  const { bestDow, counts, averages } = dayOfWeekDistribution(logs);
  if ((counts[bestDow] ?? 0) > 1 && (averages[bestDow] ?? 0) > 0) {
    const tempDate = new Date();
    tempDate.setDate(tempDate.getDate() - tempDate.getDay() + bestDow);
    insights.push({
      id: 'best_dow',
      icon: '📅',
      title: t('stats.insights.bestDow.title'),
      body: t('stats.insights.bestDow.body', { day: fullDay(tempDate) }),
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
      title: t('stats.insights.milestone.title'),
      body: t('stats.insights.milestone.body', {
        target: nextMilestone,
        weeks: weeksLeft
      }),
      priority: 30,
      tone: 'neutral'
    });
  }

  return insights.sort((a, b) => b.priority - a.priority);
}
