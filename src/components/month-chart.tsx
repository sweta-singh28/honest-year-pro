import type { MonthStats } from "@/lib/evidence";
import { formatCompact, formatLongMonth, formatMonth, formatNumber } from "@/lib/format";
import { readMeasure, type Measure } from "@/lib/overview";

interface MonthChartProps {
  months: MonthStats[];
  measure: Measure;
  selectedMonth: string;
  onSelect: (month: string) => void;
}

/** One bar per month. Each bar is a button that names its value, so the chart never relies on colour. */
export function MonthChart({ months, measure, selectedMonth, onSelect }: MonthChartProps) {
  const highest = Math.max(1, ...months.map((stats) => readMeasure(stats, measure)));

  return (
    <ul className="grid grid-cols-12 gap-1 sm:gap-3" aria-label={`${measure} by month`}>
      {months.map((stats) => {
        const value = readMeasure(stats, measure);
        return (
          <li key={stats.month}>
            <button
              type="button"
              aria-pressed={stats.month === selectedMonth}
              aria-label={`${formatLongMonth(stats.month)}: ${formatNumber(value)} ${measure}`}
              onClick={() => onSelect(stats.month)}
              className="group flex w-full flex-col items-stretch rounded-xl text-center text-xs tabular-nums text-muted aria-pressed:font-medium aria-pressed:text-ink sm:text-sm"
            >
              <span className="flex h-56 flex-col justify-end lg:h-72">
                <span className="mb-1.5">{formatCompact(value)}</span>
                <span
                  className="min-h-1 rounded-lg bg-tonal transition-[height,background-color] duration-300 ease-emphasized group-hover:bg-accent-soft group-aria-pressed:bg-accent sm:rounded-2xl"
                  style={{ height: `${(value / highest) * 85}%` }}
                />
              </span>
              <span className="pt-2 pb-1 max-sm:hidden">{formatMonth(stats.month)}</span>
              <span className="pt-2 pb-1 sm:hidden">{formatMonth(stats.month).charAt(0)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
