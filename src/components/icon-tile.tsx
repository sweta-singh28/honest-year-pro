import type { LucideIcon } from "lucide-react";
import type { Tone } from "./kinds";

interface IconTileProps {
  Icon: LucideIcon;
  /** Only for a kind of record, which has the same colour everywhere. */
  tone?: Tone;
}

/** A small round icon. The text beside it always says the same thing. */
export function IconTile({ Icon, tone }: IconTileProps) {
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tone ? `${tone.wash} ${tone.text}` : "bg-tonal text-ink"}`}
    >
      <Icon aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
    </span>
  );
}
