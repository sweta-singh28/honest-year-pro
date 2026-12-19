import type { Tone } from "./kinds";

const WIDTH = 100;
const HEIGHT = 28;
const PADDING = 2;

/** The shape of twelve months behind one number. The exact values are in the table at the foot of the page. */
export function Sparkline({ values, tone }: { values: number[]; tone: Tone }) {
  const highest = Math.max(1, ...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * WIDTH;
    const y = HEIGHT - PADDING - (value / highest) * (HEIGHT - PADDING * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-10 w-full">
      <polygon points={`0,${HEIGHT} ${points.join(" ")} ${WIDTH},${HEIGHT}`} fill={tone.color} opacity={0.12} />
      <polyline
        points={points.join(" ")}
        fill="none"
        className={tone.stroke}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
