import { EyeOff, Milestone, Repeat2, type LucideIcon } from "lucide-react";
import type { Insight } from "@/lib/types";
import { TONES, type Tone } from "./kinds";

interface InsightKindStyle {
  kind: Insight["kind"];
  /** For one insight. */
  label: string;
  /** For a group of them. */
  title: string;
  meaning: string;
  Icon: LucideIcon;
  tone: Tone;
}

export const INSIGHT_KIND_STYLES: InsightKindStyle[] = [
  {
    kind: "turning_point",
    label: "Turning point",
    title: "Turning points",
    meaning: "Moments after which the year looked different",
    Icon: Milestone,
    tone: TONES.blue,
  },
  {
    kind: "pattern",
    label: "Pattern",
    title: "Patterns",
    meaning: "What kept repeating",
    Icon: Repeat2,
    tone: TONES.green,
  },
  {
    kind: "blind_spot",
    label: "Blind spot",
    title: "Blind spots",
    meaning: "What you may not have noticed",
    Icon: EyeOff,
    tone: TONES.orange,
  },
];

export function insightKindStyle(kind: Insight["kind"]): InsightKindStyle {
  return INSIGHT_KIND_STYLES.find((style) => style.kind === kind) ?? INSIGHT_KIND_STYLES[0];
}
