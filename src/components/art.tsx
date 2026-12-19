import { CalendarDays, FolderKanban, NotebookPen, ReceiptText, type LucideIcon } from "lucide-react";

const PLANETS: { Icon: LucideIcon; fill: string; x: number; y: number }[] = [
  { Icon: NotebookPen, fill: "fill-journal", x: 176, y: 64 },
  { Icon: CalendarDays, fill: "fill-calendar", x: 64, y: 176 },
  { Icon: ReceiptText, fill: "fill-expense", x: 190, y: 170 },
  { Icon: FolderKanban, fill: "fill-project", x: 72, y: 74 },
];

/** The year as a small solar system: every kind of record circles the same sun, past twelve months. */
export function YearOrbit({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 240" className={`shrink-0 text-surface ${className}`}>
      <g fill="none" stroke="currentColor">
        <circle cx={120} cy={120} r={50} strokeOpacity={0.25} />
        <circle cx={120} cy={120} r={80} strokeOpacity={0.25} />
        <circle
          cx={120}
          cy={120}
          r={110}
          strokeOpacity={0.45}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray="0.1 57.49"
        />
      </g>
      <circle cx={120} cy={120} r={26} className="fill-highlight" />
      <circle cx={120} cy={120} r={16} className="fill-surface/45" />
      <g className="origin-center animate-settle">
        {PLANETS.map(({ Icon, fill, x, y }) => (
          <g key={fill}>
            <circle cx={x} cy={y} r={19} className={fill} />
            <Icon x={x - 9} y={y - 9} width={18} height={18} strokeWidth={2} />
          </g>
        ))}
      </g>
    </svg>
  );
}
