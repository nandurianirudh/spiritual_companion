/** Pure helpers for the Sandhyavandanam main part (book steps 6-24). */
import type { Purpose, SandhyaStep, SandhyaTime } from "../api/client";

export function timeOf(purpose: Purpose): SandhyaTime {
  if (purpose === "sandhya_madhyahnika") return "madhyahnika";
  if (purpose === "sandhya_sayam") return "sayam";
  return "pratah";
}

/**
 * Has the sandhya's main time passed (book Q40)? Morning: after sunrise. Midday: after
 * the madhyahna part, the 3rd of the day's 5 equal parts. Evening: after sunset.
 * Times are epoch ms; sunrise/sunset come from the day's Panchangam.
 */
export function isLate(lateAfter: string, now: number, sunrise: number, sunset: number): boolean {
  if (lateAfter === "sunrise") return now > sunrise;
  if (lateAfter === "sunset") return now > sunset;
  if (lateAfter === "madhyahna_end") return now > sunrise + ((sunset - sunrise) * 3) / 5;
  return false;
}

/** Steps to show: the chaturtha arghya (and its pranayamam) only when late. */
export function visibleSteps(steps: SandhyaStep[], late: boolean): SandhyaStep[] {
  return steps.filter((s) => s.conditional !== "late" || late);
}

export const JAPA_COUNTS = [10, 11, 28, 108, 1008];
