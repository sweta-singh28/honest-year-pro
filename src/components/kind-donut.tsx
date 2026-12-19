import { formatNumber } from "@/lib/format";
import type { MonthStats } from "@/lib/evidence";
import { kindShares, totalOf } from "@/lib/overview";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";

/** With this radius the ring is 100 units long, so a percentage is also a length. */
const RADIUS = 100 / (2 * Math.PI);
const GAP = 0.8;

/** Which kinds of record the year is built from. The list carries every number, so the ring is only a shortcut. */
export function KindDonut({ months }: { months: MonthStats[] }) {
  const shares = kindShares(months, KINDS_IN_ORDER);
  const starts = shares.map((_, index) => shares.slice(0, index).reduce((sum, { percent }) => sum + percent, 0));

  return (
    <div className="flex grow flex-col items-center justify-evenly gap-6">
      <div className="relative size-48 lg:size-60">
        <svg aria-hidden="true" viewBox="0 0 40 40" className="-rotate-90">
          {shares.map(({ kind, percent }, index) => {
            const length = Math.max(percent - (shares.length > 1 ? GAP : 0), 0.5);
            return (
              <circle
                key={kind}
                cx={20}
                cy={20}
                r={RADIUS}
                fill="none"
                strokeWidth={5.5}
                strokeDasharray={`${length} ${100 - length}`}
                strokeDashoffset={-starts[index]}
                className={KIND_STYLES[kind].tone.stroke}
              />
            );
          })}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-medium tabular-nums">{formatNumber(totalOf(months, "entries"))}</span>
          <span className="text-sm text-muted">entries</span>
        </p>
      </div>
      <ul className="w-full space-y-3">
        {shares.map(({ kind, count, percent }) => (
          <li key={kind} className="flex items-center gap-2.5">
            <span className="size-3 rounded-sm" style={{ background: KIND_STYLES[kind].tone.color }} />
            {KIND_STYLES[kind].label}
            <span className="ml-auto text-muted tabular-nums">{Math.round(percent)}%</span>
            <span className="w-10 text-right font-medium tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
