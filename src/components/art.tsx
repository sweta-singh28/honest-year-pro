import { CalendarDays, FolderKanban, NotebookPen, ReceiptText, type LucideIcon } from "lucide-react";

const SMALL_ART = "h-16 w-auto shrink-0";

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

export function PlanetArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" className={SMALL_ART}>
      <circle cx={48} cy={36} r={22} className="fill-ink" />
      <path
        d="M36 24a17 17 0 0 1 12-5"
        fill="none"
        className="stroke-highlight"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M28 42C14 49 8 55 11 59c5 6 30-1 53-15s30-27 25-31c-3-3-12-1-22 4"
        fill="none"
        className="stroke-surface"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <circle cx={14} cy={18} r={4} className="fill-expense" />
      <circle cx={84} cy={56} r={5} className="fill-journal" />
    </svg>
  );
}

export function JournalArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" className={SMALL_ART}>
      <rect x={10} y={10} width={50} height={56} rx={9} className="fill-journal" transform="rotate(-7 35 38)" />
      <rect x={18} y={8} width={50} height={56} rx={9} className="fill-surface" />
      <path d="M28 22h30M28 33h30M28 44h17" className="stroke-journal/45" strokeWidth={4.5} strokeLinecap="round" />
      <g transform="rotate(38 74 42)">
        <path d="M69 20a3 3 0 0 1 3-3h5a3 3 0 0 1 3 3v31H69z" className="fill-highlight" />
        <path d="M69 51h11l-5.500 10z" className="fill-ink" />
      </g>
    </svg>
  );
}

export function CalendarArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" className={SMALL_ART}>
      <rect x={14} y={12} width={62} height={54} rx={10} className="fill-surface" />
      <path d="M14 28v-6a10 10 0 0 1 10-10h42a10 10 0 0 1 10 10v6z" className="fill-calendar" />
      <path d="M31 8v8M59 8v8" className="stroke-ink" strokeWidth={5} strokeLinecap="round" />
      <g className="fill-calendar/40">
        <circle cx={27} cy={39} r={4} />
        <circle cx={39} cy={39} r={4} />
        <circle cx={51} cy={39} r={4} />
        <circle cx={63} cy={39} r={4} />
        <circle cx={27} cy={53} r={4} />
        <circle cx={39} cy={53} r={4} />
      </g>
      <circle cx={72} cy={55} r={14} className="fill-highlight" />
      <path
        d="m66 55 4.500 4.500 8-9"
        fill="none"
        className="stroke-ink"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ExpensesArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" className={SMALL_ART}>
      <path d="M16 14a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v52l-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5z" className="fill-surface" />
      <path d="M26 20h28M26 31h28M26 42h14" className="stroke-expense/50" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={70} cy={48} r={17} className="fill-expense" />
      <circle cx={70} cy={48} r={10} fill="none" className="stroke-surface" strokeWidth={3.5} />
    </svg>
  );
}
