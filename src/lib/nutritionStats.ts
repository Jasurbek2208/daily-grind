import type { DayLog } from '@/types';
import { sumMacros } from './macros';
import { isDayCompleted } from './stats';

export interface NutritionStats {
  /** Days with at least one food entry */
  daysLogged: number;
  totalProtein: number;
  /** Average protein over LOGGED days */
  avgProtein: number;
  /** Average calories over LOGGED days */
  avgKcal: number;
  /** Days protein target was reached */
  daysProteinMet: number;
  /** 0..1 over logged days */
  proteinMetRate: number;
  bestProteinDay: number;
  /** Days where the workout was completed AND the protein target was met */
  perfectDays: number;
}

/**
 * Aggregate nutrition stats from the same logs used for workout stats.
 * Lets the Stats screen present training + nutrition as ONE combined analysis.
 */
export function calculateNutritionStats(
  logs: Record<string, DayLog>,
  targetProtein: number
): NutritionStats {
  let daysLogged = 0;
  let totalProtein = 0;
  let totalKcal = 0;
  let daysProteinMet = 0;
  let bestProteinDay = 0;
  let perfectDays = 0;

  for (const date of Object.keys(logs)) {
    const log = logs[date];
    const entries = log?.foodEntries;
    if (!entries || entries.length === 0) continue;

    const m = sumMacros(entries);
    daysLogged++;
    totalProtein += m.protein;
    totalKcal += m.kcal;
    bestProteinDay = Math.max(bestProteinDay, m.protein);

    const met = targetProtein > 0 && m.protein >= targetProtein;
    if (met) daysProteinMet++;
    if (met && isDayCompleted(log)) perfectDays++;
  }

  return {
    daysLogged,
    totalProtein: Math.round(totalProtein),
    avgProtein: daysLogged > 0 ? Math.round(totalProtein / daysLogged) : 0,
    avgKcal: daysLogged > 0 ? Math.round(totalKcal / daysLogged) : 0,
    daysProteinMet,
    proteinMetRate: daysLogged > 0 ? daysProteinMet / daysLogged : 0,
    bestProteinDay: Math.round(bestProteinDay),
    perfectDays
  };
}
