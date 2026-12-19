import type { Tone } from "./kinds";

/** The shape of twelve months behind one number, with the highest month in full colour. */
export function SparkBars({ values, tone }: { values: number[]; tone: Tone }) {
  const highest = Math.max(1, ...values);
  return (
    <div aria-hidden="true" className="flex h-10 w-24 items-end gap-1">
      {values.map((value, month) => (
        <span
          key={month}
          className="flex-1 origin-bottom animate-grow rounded-full"
          style={{
            height: `${Math.max(8, (value / highest) * 100)}%`,
            background: tone.color,
            opacity: value === highest ? 1 : 0.28,
            animationDelay: `${month * 30}ms`,
          }}
        />
      ))}
    </div>
  );
}
