import { useMemo } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatMonth, formatNumber } from "@/lib/format";
import { THIN_MONTH } from "@/lib/overview";
import { ENTRY_KINDS, type Entry } from "@/lib/types";

interface Row {
  label: string;
  read: (stats: MonthStats) => number;
}

/** Shades a cell by its share of the row's highest value. Low tints keep the text readable. */
function shade(value: number, highest: number): string | undefined {
  if (value === 0) return undefined;
  const percent = Math.round(10 + (value / highest) * 70);
  return `color-mix(in srgb, var(--color-accent) ${percent}%, var(--color-surface))`;
}

/** The year at a glance. It is a real table, so the numbers work without the shading. */
export function YearGrid({ entries, year }: { entries: Entry[]; year: number }) {
  const months = useMemo(() => monthlyStats(entries, year), [entries, year]);
  const usedKinds = ENTRY_KINDS.filter((kind) => months.some((stats) => stats.counts[kind]));
  const thinMonths = months.filter((stats) => stats.total < THIN_MONTH).map((stats) => formatMonth(stats.month));

  const rows: Row[] = [
    ...usedKinds.map((kind) => ({ label: `${kind} entries`, read: (stats: MonthStats) => stats.counts[kind] ?? 0 })),
    { label: "Hours logged", read: (stats: MonthStats) => Math.round(stats.hours) },
    { label: "Spend", read: (stats: MonthStats) => Math.round(stats.spend) },
  ].filter((row) => months.some((stats) => row.read(stats) > 0));

  return (
    <section className="card">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${year} by month`}>
        <table className="w-full min-w-[46rem] border-separate border-spacing-1 text-sm tabular-nums">
          <caption className="mb-4 text-left text-2xl">
            {year} by month
            <span className="ml-3 text-sm text-muted">Darker means more, within each row</span>
          </caption>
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
            {rows.map(({ label, read }) => {
              const highest = Math.max(...months.map(read));
              return (
                <tr key={label}>
                  <th scope="row" className="whitespace-nowrap p-1 pr-3 text-left font-medium first-letter:uppercase">
                    {label}
                  </th>
                  {months.map((stats) => (
                    <td
                      key={stats.month}
                      className="rounded-lg bg-sunken p-2.5 text-center"
                      style={{ background: shade(read(stats), highest) }}
                    >
                      {formatNumber(read(stats))}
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
    </section>
  );
}
