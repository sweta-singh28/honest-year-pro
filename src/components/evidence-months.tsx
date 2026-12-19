import { monthlyStats } from "@/lib/evidence";
import { formatMonth } from "@/lib/format";
import type { Entry } from "@/lib/types";
import { KindStack } from "./kind-stack";

const BAR_HEIGHT_REM = 3;

/** When the proof happened, in the colours of the records. The list of entries beside it carries every date. */
export function EvidenceMonths({ entries, year }: { entries: Entry[]; year: number }) {
  const months = monthlyStats(entries, year);
  const highest = Math.max(1, ...months.map((stats) => stats.total));
  return (
    <div aria-hidden="true" className="grid grid-cols-12 gap-1 text-center text-xs text-muted sm:gap-1.5">
      {months.map(({ month, total, counts }) => (
        <div key={month} className="flex flex-col justify-end gap-1.5">
          {total > 0 ? (
            <div style={{ height: `${Math.max(0.5, (total / highest) * BAR_HEIGHT_REM)}rem` }}>
              <KindStack counts={counts} />
            </div>
          ) : (
            <span className="h-1.5 rounded-md bg-line" />
          )}
          <span className={total > 0 ? "font-medium text-ink" : ""}>{formatMonth(month).slice(0, 3)}</span>
        </div>
      ))}
    </div>
  );
}
