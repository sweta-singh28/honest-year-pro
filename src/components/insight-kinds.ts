import { EyeOff, Milestone, Repeat2, type LucideIcon } from "lucide-react";
import type { Insight } from "@/lib/types";

interface InsightKindStyle {
  kind: Insight["kind"];
  /** For one insight. */
  label: string;
  /** For a group of them. */
  title: string;
  meaning: string;
  Icon: LucideIcon;
}

export const INSIGHT_KIND_STYLES: InsightKindStyle[] = [
  {
    kind: "turning_point",
    label: "Turning point",
    title: "Turning points",
    meaning: "When things changed",
    Icon: Milestone,
  },
  {
    kind: "pattern",
    label: "Pattern",
    title: "Patterns",
    meaning: "What kept repeating",
    Icon: Repeat2,
  },
  {
    kind: "blind_spot",
    label: "Blind spot",
    title: "Blind spots",
    meaning: "What you may have missed",
    Icon: EyeOff,
  },
];

export function insightKindStyle(kind: Insight["kind"]): InsightKindStyle {
  return INSIGHT_KIND_STYLES.find((style) => style.kind === kind) ?? INSIGHT_KIND_STYLES[0];
}

/** The address of the Insights page with one insight open. */
export function insightLink(id: string): string {
  return `/insights?show=${id}`;
}
