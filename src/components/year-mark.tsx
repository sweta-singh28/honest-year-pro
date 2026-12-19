/** One colour per month, from warm to cool. */
const MONTH_COLORS = [
  "#ff4a2b",
  "#ff6a3d",
  "#ff8a4c",
  "#ff6f7d",
  "#f0468c",
  "#d63aa6",
  "#a43ddb",
  "#7c3aed",
  "#5b5bff",
  "#2563ff",
  "#1f8fff",
  "#17b5d6",
];
const SECONDS_PER_TURN = 1.2;

interface YearMarkProps {
  className?: string;
  /** Lights the months one after another while the AI works. */
  isBusy?: boolean;
}

/** The logo: twelve months in a ring around a pupil, because hindsight is looking back over a year. */
export function YearMark({ className = "size-8", isBusy = false }: YearMarkProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
      {MONTH_COLORS.map((color, month) => (
        <line
          key={color}
          x1={16}
          x2={16}
          y1={2.5}
          y2={8}
          stroke={color}
          strokeWidth={3.2}
          strokeLinecap="round"
          transform={`rotate(${month * 30} 16 16)`}
          className={isBusy ? "animate-tick" : ""}
          style={isBusy ? { animationDelay: `${(month / 12 - 1) * SECONDS_PER_TURN}s` } : undefined}
        />
      ))}
      <circle cx={16} cy={16} r={3.6} fill="currentColor" />
    </svg>
  );
}
