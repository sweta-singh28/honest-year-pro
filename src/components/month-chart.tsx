import type { MonthStats } from "@/lib/evidence";
import { formatCompact, formatLongMonth, formatMonth, formatNumber } from "@/lib/format";
import { axisTicks, readMeasure, type Measure } from "@/lib/overview";
import { KindStack } from "./kind-stack";

/** Entries are drawn in the colours of their kinds. The other two measures have one colour each. */
const SOLID_COLORS = { hours: "bg-calendar", spend: "bg-expense" } as const;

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
      <div aria-hidden="true" className="absolute inset-x-0 top-8 h-44 text-xs text-muted tabular-nums">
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
                <span className="flex h-52 flex-col justify-end">
                  <span className="mx-auto mb-1.5 w-fit rounded-full px-2 py-0.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-pressed:bg-ink group-aria-pressed:text-surface group-aria-pressed:opacity-100">
                    {formatCompact(value)}
                  </span>
                  <span
                    className="opacity-45 transition-opacity group-hover:opacity-80 group-aria-pressed:opacity-100"
                    style={{ height: `${(value / top) * 11}rem` }}
                  >
                    {measure === "entries" ? (
                      <KindStack counts={stats.counts} />
                    ) : (
                      <span className={`block h-full rounded-md ${SOLID_COLORS[measure]}`} />
                    )}
                  </span>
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
