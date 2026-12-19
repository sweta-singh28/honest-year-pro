import { ChevronDown } from "lucide-react";
import { useMemo } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatMonth, formatNumber } from "@/lib/format";
import { THIN_MONTH } from "@/lib/overview";
import type { Entry } from "@/lib/types";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";

interface Row {
  label: string;
  color: string;
  read: (stats: MonthStats) => number;
}

/** Shades a cell by its share of the row's highest value. Low tints keep the text readable. */
function shade({ color }: Row, value: number, highest: number): string | undefined {
  if (value === 0) return undefined;
  const percent = Math.round(6 + (value / highest) * 34);
  return `color-mix(in srgb, ${color} ${percent}%, var(--color-surface))`;
}

/** The year at a glance. It is a real table, so the numbers work without the shading. */
export function YearGrid({ entries, year }: { entries: Entry[]; year: number }) {
  const months = useMemo(() => monthlyStats(entries, year), [entries, year]);
  const usedKinds = KINDS_IN_ORDER.filter((kind) => months.some((stats) => stats.counts[kind]));
  const thinMonths = months.filter((stats) => stats.total < THIN_MONTH).map((stats) => formatMonth(stats.month));

  const rows: Row[] = [
    ...usedKinds.map((kind) => ({
      label: KIND_STYLES[kind].label,
      color: KIND_STYLES[kind].tone.color,
      read: (stats: MonthStats) => stats.counts[kind] ?? 0,
    })),
    { label: "Hours logged", color: "var(--color-calendar)", read: (stats: MonthStats) => Math.round(stats.hours) },
    { label: "Spend", color: "var(--color-expense)", read: (stats: MonthStats) => Math.round(stats.spend) },
  ].filter((row) => months.some((stats) => row.read(stats) > 0));

  return (
    <details className="card group">
      <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-medium">
        Every number by month
        <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={`${year} by month`}>
        <table className="w-full min-w-[46rem] border-separate border-spacing-1 text-sm tabular-nums">
          <caption className="mb-3 text-left text-sm text-muted">Darker means more, within each row</caption>
          <thead>
            <tr>
              <td />
              {months.map((stats) => (
                <th key={stats.month} scope="col" className="p-1 font-medium">
                  {formatMonth(stats.month)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const highest = Math.max(...months.map(row.read));
              return (
                <tr key={row.label}>
                  <th scope="row" className="whitespace-nowrap p-1 pr-3 text-left font-medium">
                    {row.label}
                  </th>
                  {months.map((stats) => (
                    <td
                      key={stats.month}
                      className="rounded-lg bg-sunken p-2.5 text-center"
                      style={{ background: shade(row, row.read(stats), highest) }}
                    >
                      {formatNumber(row.read(stats))}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {thinMonths.length > 0 && (
        <p className="mt-3 text-warn">
          Not much to go on for {thinMonths.join(", ")}. Insights about these months will be weaker.
        </p>
      )}
    </details>
  );
}
