interface OrbitMarkProps {
  className?: string;
  /** Sends the planet around while the AI works. */
  isBusy?: boolean;
}

/** The logo: a planet on its path, because a year is one trip around the sun. */
export function OrbitMark({ className = "size-8", isBusy = false }: OrbitMarkProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
      <rect width={32} height={32} rx={10} className="fill-highlight" />
      <g className={`origin-center text-ink ${isBusy ? "animate-orbit" : ""}`}>
        <path
          d="M21.6 9.3A8.7 8.7 0 1 0 24.6 14.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <circle cx={23.3} cy={8.7} r={3.5} fill="currentColor" />
      </g>
    </svg>
  );
}
