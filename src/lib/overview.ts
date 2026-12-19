import { monthOf, type MonthStats } from "./evidence";
import type { Entry, Insight } from "./types";

export const MEASURES = ["entries", "hours", "spend"] as const;
export type Measure = (typeof MEASURES)[number];

/** Fewer entries than this is too little to judge a month by. */
export const THIN_MONTH = 3;

const READERS: Record<Measure, (stats: MonthStats) => number> = {
  entries: (stats) => stats.total,
  hours: (stats) => stats.hours,
  spend: (stats) => stats.spend,
};

export function readMeasure(stats: MonthStats, measure: Measure): number {
  return READERS[measure](stats);
}

export function totalOf(months: MonthStats[], measure: Measure): number {
  return months.reduce((sum, stats) => sum + readMeasure(stats, measure), 0);
}

/** The month with the highest value, or the first month when all are empty. */
export function peakMonth(months: MonthStats[], measure: Measure): MonthStats {
  return months.reduce((peak, stats) => (readMeasure(stats, measure) > readMeasure(peak, measure) ? stats : peak));
}

/** Insights in use that cite at least one entry from the month. */
export function insightsCiting(insights: Insight[], entries: Entry[], month: string): Insight[] {
  const ids = new Set(entries.filter((entry) => monthOf(entry) === month).map((entry) => entry.id));
  return insights.filter(
    (insight) => insight.status !== "dismissed" && insight.evidenceIds.some((id) => ids.has(id)),
  );
}
