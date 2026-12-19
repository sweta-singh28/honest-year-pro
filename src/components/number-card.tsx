import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const TINTS = {
  blue: "bg-journal-soft",
  lime: "bg-highlight",
  orange: "bg-expense-soft",
  green: "bg-calendar-soft",
} as const;

interface NumberCardProps {
  label: string;
  value: string;
  note?: string;
  Icon: LucideIcon;
  tint: keyof typeof TINTS;
  /** The small chart beside the icon. */
  children: ReactNode;
}

export function NumberCard({ label, value, note, Icon, tint, children }: NumberCardProps) {
  return (
    <section className={`flex min-w-0 flex-col justify-between gap-4 rounded-card p-4 ${TINTS[tint]}`}>
      <div className="flex items-start justify-between gap-3">
        <Icon aria-hidden="true" className="size-5 shrink-0 max-sm:hidden" strokeWidth={1.75} />
        {children}
      </div>
      <div>
        <p className="text-3xl font-medium tracking-tight tabular-nums">{value}</p>
        <h2 className="text-sm font-medium tracking-normal">{label}</h2>
        {note && <p className="text-sm text-ink/75">{note}</p>}
      </div>
    </section>
  );
}
