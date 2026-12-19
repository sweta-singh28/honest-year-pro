import { ArrowUpRight, CalendarDays, NotebookPen, ReceiptText, Orbit, type LucideIcon } from "lucide-react";
import { AI_EXTENSIONS } from "@/lib/parse";

const FILE_STARTERS = [
  {
    title: "Journal",
    description: "Text, Word, PDF or photos",
    extensions: [".md", ".txt", ".docx", ...AI_EXTENSIONS],
    Icon: NotebookPen,
  },
  {
    title: "Calendar",
    description: "An .ics file",
    extensions: [".ics"],
    Icon: CalendarDays,
  },
  {
    title: "Expenses",
    description: "CSV, Excel or receipts",
    extensions: [".csv", ".xlsx", ...AI_EXTENSIONS],
    Icon: ReceiptText,
  },
];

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
      <ul className={`grid gap-4 ${hasYear ? "sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
        {!hasYear && (
          <li>
            <StarterCard
              title="Load sample year"
              description="The 2026 of Asha, a fictional designer"
              Icon={Orbit}
              isMain
              disabled={isReading}
              onClick={onLoadSample}
            />
          </li>
        )}
        {FILE_STARTERS.map(({ title, description, extensions, Icon }) => (
          <li key={title}>
            <StarterCard
              title={title}
              description={description}
              Icon={Icon}
              disabled={isReading}
              onClick={() => onChooseFiles(extensions)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface StarterCardProps {
  title: string;
  description: string;
  Icon: LucideIcon;
  /** The quickest way in, in the loud colour. */
  isMain?: boolean;
  disabled: boolean;
  onClick: () => void;
}

function StarterCard({ title, description, Icon, isMain = false, disabled, onClick }: StarterCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-full min-h-32 w-full flex-col justify-between gap-5 rounded-card p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:p-5 ${
        isMain ? "bg-highlight hover:bg-highlight/80" : "bg-surface hover:bg-sunken"
      }`}
    >
      <span className="flex w-full items-start justify-between">
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
        <ArrowUpRight aria-hidden="true" className="size-5" />
      </span>
      <span>
        <span className="block text-lg leading-snug font-medium">{title}</span>
        <span className={`block text-sm ${isMain ? "" : "text-muted"}`}>{description}</span>
      </span>
    </button>
  );
}
