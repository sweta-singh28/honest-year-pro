import { monthOf, type MonthStats } from "./evidence";
import type { Entry, EntryKind, Insight } from "./types";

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
  return insights.filter((insight) => insight.status !== "dismissed" && insight.evidenceIds.some((id) => ids.has(id)));
}

export interface KindShare {
  kind: EntryKind;
  count: number;
  /** From 0 to 100. */
  percent: number;
}

/** How much each kind of record contributes, in the order given. Kinds with nothing are left out. */
export function kindShares(months: MonthStats[], order: EntryKind[]): KindShare[] {
  const total = totalOf(months, "entries");
  return order
    .map((kind) => ({ kind, count: months.reduce((sum, { counts }) => sum + (counts[kind] ?? 0), 0) }))
    .filter(({ count }) => count > 0)
    .map(({ kind, count }) => ({ kind, count, percent: (count / total) * 100 }));
}

const AXIS_STEPS = [1, 2, 2.5, 5, 10];

/** Round numbers from zero to just above the highest value, for a chart's gridlines. */
export function axisTicks(highest: number, lines = 4): number[] {
  const roughStep = Math.max(highest, lines) / lines;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = magnitude * (AXIS_STEPS.find((option) => option * magnitude >= roughStep) ?? 10);
  return Array.from({ length: Math.ceil(Math.max(highest, 1) / step) + 1 }, (_, index) => index * step);
}
