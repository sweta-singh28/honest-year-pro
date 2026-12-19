import type { LucideIcon } from "lucide-react";
import type { Tone } from "./kinds";

/** A small coloured square with an icon. The colour says what kind of thing it is, and text beside it says so too. */
export function IconTile({ Icon, tone }: { Icon: LucideIcon; tone: Tone }) {
  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${tone.tile}`}>
      <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
    </span>
  );
}
