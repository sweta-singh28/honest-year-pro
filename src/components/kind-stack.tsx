import type { MonthStats } from "@/lib/evidence";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";

/** One bar made of the kinds of record in it. Fills the height it is given, with the first kind at the bottom. */
export function KindStack({ counts }: { counts: MonthStats["counts"] }) {
  return (
    <span className="flex h-full flex-col-reverse gap-0.5 overflow-hidden rounded-md">
      {KINDS_IN_ORDER.filter((kind) => counts[kind]).map((kind) => (
        <span
          key={kind}
          className="min-h-0.5"
          style={{ flexGrow: counts[kind], flexBasis: 0, background: KIND_STYLES[kind].tone.color }}
        />
      ))}
    </span>
  );
}
