import {
  Activity,
  CalendarDays,
  FolderKanban,
  NotebookPen,
  ReceiptText,
  StickyNote,
  type LucideIcon,
} from "lucide-react";
import type { EntryKind } from "@/lib/types";

export interface Tone {
  /** A light wash behind text. */
  wash: string;
  text: string;
  stroke: string;
  color: string;
}

/** Full class names, because Tailwind only keeps the ones it can read in the source. */
export const TONES = {
  blue: {
    wash: "bg-journal/12",
    text: "text-journal",
    stroke: "stroke-journal",
    color: "var(--color-journal)",
  },
  orange: {
    wash: "bg-expense/12",
    text: "text-expense",
    stroke: "stroke-expense",
    color: "var(--color-expense)",
  },
  sky: {
    wash: "bg-project/12",
    text: "text-project",
    stroke: "stroke-project",
    color: "var(--color-project)",
  },
  green: {
    wash: "bg-calendar/12",
    text: "text-calendar",
    stroke: "stroke-calendar",
    color: "var(--color-calendar)",
  },
  teal: {
    wash: "bg-activity/12",
    text: "text-activity",
    stroke: "stroke-activity",
    color: "var(--color-activity)",
  },
  grey: {
    wash: "bg-tonal",
    text: "text-note",
    stroke: "stroke-note",
    color: "var(--color-note)",
  },
} as const satisfies Record<string, Tone>;

interface KindStyle {
  label: string;
  Icon: LucideIcon;
  tone: Tone;
}

/** In chart order: neighbouring colours stay easy to tell apart, including for colour-blind readers. */
export const KIND_STYLES: Record<EntryKind, KindStyle> = {
  journal: { label: "Journal", Icon: NotebookPen, tone: TONES.blue },
  expense: { label: "Expenses", Icon: ReceiptText, tone: TONES.orange },
  project: { label: "Project", Icon: FolderKanban, tone: TONES.sky },
  calendar: { label: "Calendar", Icon: CalendarDays, tone: TONES.green },
  activity: { label: "Activity", Icon: Activity, tone: TONES.teal },
  note: { label: "Notes", Icon: StickyNote, tone: TONES.grey },
};

export const KINDS_IN_ORDER = Object.keys(KIND_STYLES) as EntryKind[];
