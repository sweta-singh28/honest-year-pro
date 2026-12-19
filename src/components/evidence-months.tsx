import { monthlyStats } from "@/lib/evidence";
import { formatMonth } from "@/lib/format";
import type { Entry } from "@/lib/types";

const BAR_HEIGHT_REM = 2.5;

/** When the proof happened. The list of entries beside it carries every date, so this is only a shortcut. */
export function EvidenceMonths({ entries, year }: { entries: Entry[]; year: number }) {
  const months = monthlyStats(entries, year);
  const highest = Math.max(1, ...months.map((stats) => stats.total));
  return (
    <div aria-hidden="true" className="grid grid-cols-12 gap-1 text-center text-xs text-muted sm:gap-2">
      {months.map(({ month, total }) => (
        <div key={month} className="flex flex-col justify-end gap-1.5">
          <span
            className={`rounded-md ${total > 0 ? "bg-accent" : "bg-line"}`}
            style={{ height: `${Math.max(0.375, (total / highest) * BAR_HEIGHT_REM)}rem` }}
          />
          <span className={total > 0 ? "font-medium text-ink" : ""}>
            {formatMonth(month).charAt(0)}
            <span className="max-sm:hidden">{formatMonth(month).slice(1, 3)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
