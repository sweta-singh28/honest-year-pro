import type { MonthStats } from "@/lib/evidence";
import { formatCompact, formatLongMonth, formatMonth, formatNumber } from "@/lib/format";
import { readMeasure, type Measure } from "@/lib/overview";

interface MonthChartProps {
  months: MonthStats[];
  measure: Measure;
  selectedMonth: string;
  onSelect: (month: string) => void;
}

/** One bar per month. Each bar is a button with its value written on it, so it never relies on colour. */
export function MonthChart({ months, measure, selectedMonth, onSelect }: MonthChartProps) {
  const highest = Math.max(1, ...months.map((stats) => readMeasure(stats, measure)));

  return (
    <ul className="grid grid-cols-12 gap-0.5 sm:gap-2" aria-label={`${measure} by month`}>
      {months.map((stats) => {
        const value = readMeasure(stats, measure);
        const isSelected = stats.month === selectedMonth;
        return (
          <li key={stats.month}>
            <button
              type="button"
              aria-pressed={isSelected}
              aria-label={`${formatLongMonth(stats.month)}: ${formatNumber(value)} ${measure}`}
              onClick={() => onSelect(stats.month)}
              className="group flex w-full flex-col items-stretch text-center text-xs tabular-nums text-muted aria-pressed:font-semibold aria-pressed:text-ink sm:text-sm"
            >
              <span className="flex h-44 flex-col justify-end border-b border-control">
                <span className="mb-1">{formatCompact(value)}</span>
                <span
                  className="rounded-t-sm bg-accent/45 group-hover:bg-accent group-aria-pressed:bg-accent-strong"
                  style={{ height: `${(value / highest) * 80}%` }}
                />
              </span>
              <span className="py-2">{formatMonth(stats.month)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
