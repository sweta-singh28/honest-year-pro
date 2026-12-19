import { ArrowUpRight, CalendarDays, NotebookPen, ReceiptText } from "lucide-react";
import type { ReactNode } from "react";
import { AI_EXTENSIONS } from "@/lib/parse";
import { YearMark } from "./year-mark";

const FILE_STARTERS = [
  {
    title: "Journal",
    description: "Text, Word, PDF or photos",
    extensions: [".md", ".txt", ".docx", ...AI_EXTENSIONS],
    Icon: NotebookPen,
    background: "from-[#1747d1] to-[#4f8dff]",
  },
  {
    title: "Calendar",
    description: "An .ics file",
    extensions: [".ics"],
    Icon: CalendarDays,
    background: "from-[#07683a] to-[#1fae6b]",
  },
  {
    title: "Expenses",
    description: "CSV, Excel or receipts",
    extensions: [".csv", ".xlsx", ...AI_EXTENSIONS],
    Icon: ReceiptText,
    background: "from-[#a3165f] to-[#f2559f]",
  },
];

const CARD =
  "group flex h-full min-h-40 w-full flex-col justify-between gap-6 rounded-card p-4 text-left shadow-card transition duration-300 ease-emphasized hover:-translate-y-1 hover:shadow-float disabled:cursor-not-allowed disabled:opacity-60 sm:p-6";

interface HomeStarterCardsProps {
  /** The sample is only offered before there is a year, so it never mixes with someone's own entries. */
  hasYear: boolean;
  isReading: boolean;
  onLoadSample: () => void;
  onChooseFiles: (extensions: readonly string[]) => void;
}

export function HomeStarterCards({ hasYear, isReading, onLoadSample, onChooseFiles }: HomeStarterCardsProps) {
  return (
    <section aria-label={hasYear ? "Add more" : "Ways to start"}>
      <ul className={`stagger grid gap-4 ${hasYear ? "sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
        {!hasYear && (
          <li>
            <button type="button" onClick={onLoadSample} disabled={isReading} className={`${CARD} bg-surface`}>
              <CardTop>
                <YearMark className="size-9" />
              </CardTop>
              <span>
                <span className="block text-xl font-medium tracking-tight">Load sample year</span>
                <span className="block text-sm text-muted">The 2026 of Asha, a fictional designer</span>
              </span>
            </button>
          </li>
        )}
        {FILE_STARTERS.map(({ title, description, extensions, Icon, background }) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => onChooseFiles(extensions)}
              disabled={isReading}
              className={`${CARD} bg-linear-to-tr text-surface ${background}`}
            >
              <CardTop>
                <Icon aria-hidden="true" className="size-9" strokeWidth={1.5} />
              </CardTop>
              <span>
                <span className="block text-xl font-medium tracking-tight">{title}</span>
                <span className="block text-sm">{description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CardTop({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-start justify-between">
      {children}
      <ArrowUpRight
        aria-hidden="true"
        className="size-5 transition-transform duration-300 ease-emphasized group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </span>
  );
}
