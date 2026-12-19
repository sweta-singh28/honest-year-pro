import type { MonthStats } from "@/lib/evidence";
import { formatCompact, formatLongMonth, formatMonth, formatNumber } from "@/lib/format";
import { axisTicks, readMeasure, type Measure } from "@/lib/overview";

interface MonthChartProps {
  months: MonthStats[];
  measure: Measure;
  selectedMonth: string;
  onSelect: (month: string) => void;
}

/** One bar per month. Each bar is a button that names its value, so the chart never relies on colour. */
export function MonthChart({ months, measure, selectedMonth, onSelect }: MonthChartProps) {
  const ticks = axisTicks(Math.max(...months.map((stats) => readMeasure(stats, measure))));
  const top = ticks[ticks.length - 1];

  return (
    <div className="relative pl-9">
      <div aria-hidden="true" className="absolute inset-x-0 top-6 h-56 text-xs text-muted tabular-nums">
        {ticks.map((tick) => (
          <div
            key={tick}
            className="absolute inset-x-0 flex translate-y-1/2 items-center gap-2"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            <span className="w-7 text-right">{formatCompact(tick)}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
        ))}
      </div>
      <ul className="relative grid grid-cols-12 gap-1 sm:gap-3" aria-label={`${measure} by month`}>
        {months.map((stats) => {
          const value = readMeasure(stats, measure);
          return (
            <li key={stats.month}>
              <button
                type="button"
                aria-pressed={stats.month === selectedMonth}
                aria-label={`${formatLongMonth(stats.month)}: ${formatNumber(value)} ${measure}`}
                onClick={() => onSelect(stats.month)}
                className="group flex w-full flex-col items-stretch rounded-lg text-center text-xs text-muted tabular-nums aria-pressed:font-medium aria-pressed:text-ink sm:text-sm"
              >
                <span className="flex h-62 flex-col justify-end">
                  <span className="pb-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-pressed:opacity-100">
                    {formatCompact(value)}
                  </span>
                  <span
                    className="rounded-t-md bg-accent/45 transition-[height,background-color] duration-300 ease-emphasized group-hover:bg-accent group-aria-pressed:bg-accent-strong sm:rounded-t-lg"
                    style={{ height: `${(value / top) * 14}rem` }}
                  />
                </span>
                <span className="pt-2 pb-1 max-sm:hidden">{formatMonth(stats.month)}</span>
                <span className="pt-2 pb-1 sm:hidden">{formatMonth(stats.month).charAt(0)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
