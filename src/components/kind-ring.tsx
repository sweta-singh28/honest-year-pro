import type { MonthStats } from "@/lib/evidence";
import { formatNumber } from "@/lib/format";
import { kindShares, totalOf } from "@/lib/overview";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";

const TICKS = 72;

/** Which kinds of record the year is built from. The list carries every number, so the ring is only a shortcut. */
export function KindRing({ months }: { months: MonthStats[] }) {
  const shares = kindShares(months, KINDS_IN_ORDER);
  const ends = shares.map((_, index) => shares.slice(0, index + 1).reduce((sum, { percent }) => sum + percent, 0));
  const kindAt = (tick: number) => {
    const percent = ((tick + 0.5) / TICKS) * 100;
    return shares[ends.findIndex((end) => percent <= end)]?.kind;
  };

  return (
    <div className="flex grow flex-col items-center justify-evenly gap-6">
      <div className="relative size-52">
        <svg aria-hidden="true" viewBox="0 0 100 100">
          {Array.from({ length: TICKS }, (_, tick) => {
            const kind = kindAt(tick);
            return (
              <line
                key={tick}
                x1={50}
                x2={50}
                y1={2}
                y2={15}
                strokeWidth={2.2}
                strokeLinecap="round"
                transform={`rotate(${(tick * 360) / TICKS} 50 50)`}
                className={`animate-appear ${kind ? KIND_STYLES[kind].tone.stroke : "stroke-line"}`}
                style={{ animationDelay: `${tick * 10}ms` }}
              />
            );
          })}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-medium tracking-tighter tabular-nums">
            {formatNumber(totalOf(months, "entries"))}
          </span>
          <span className="text-sm text-muted">entries</span>
        </p>
      </div>
      <ul className="w-full space-y-2.5 text-sm">
        {shares.map(({ kind, count, percent }) => (
          <li key={kind} className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: KIND_STYLES[kind].tone.color }} />
            {KIND_STYLES[kind].label}
            <span className="ml-auto text-muted tabular-nums">{Math.round(percent)}%</span>
            <span className="w-8 text-right font-medium tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
