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
  /** A solid tile with a white icon on it. */
  tile: string;
  /** A light wash behind text. */
  wash: string;
  text: string;
  stroke: string;
  color: string;
}

/** Full class names, because Tailwind only keeps the ones it can read in the source. */
export const TONES = {
  blue: {
    tile: "bg-journal text-surface",
    wash: "bg-journal/8",
    text: "text-journal",
    stroke: "stroke-journal",
    color: "var(--color-journal)",
  },
  orange: {
    tile: "bg-expense text-surface",
    wash: "bg-expense/10",
    text: "text-expense",
    stroke: "stroke-expense",
    color: "var(--color-expense)",
  },
  purple: {
    tile: "bg-project text-surface",
    wash: "bg-project/8",
    text: "text-project",
    stroke: "stroke-project",
    color: "var(--color-project)",
  },
  green: {
    tile: "bg-calendar text-surface",
    wash: "bg-calendar/8",
    text: "text-calendar",
    stroke: "stroke-calendar",
    color: "var(--color-calendar)",
  },
  teal: {
    tile: "bg-activity text-surface",
    wash: "bg-activity/10",
    text: "text-activity",
    stroke: "stroke-activity",
    color: "var(--color-activity)",
  },
  grey: {
    tile: "bg-note text-surface",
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
  project: { label: "Project", Icon: FolderKanban, tone: TONES.purple },
  calendar: { label: "Calendar", Icon: CalendarDays, tone: TONES.green },
  activity: { label: "Activity", Icon: Activity, tone: TONES.teal },
  note: { label: "Notes", Icon: StickyNote, tone: TONES.grey },
};

export const KINDS_IN_ORDER = Object.keys(KIND_STYLES) as EntryKind[];
