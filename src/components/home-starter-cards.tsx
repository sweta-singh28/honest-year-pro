import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { AI_EXTENSIONS } from "@/lib/parse";
import { CalendarArt, ExpensesArt, JournalArt, PlanetArt } from "./art";

const FILE_STARTERS = [
  {
    title: "Journal",
    description: "Text, Word, PDF or photos",
    extensions: [".md", ".txt", ".docx", ...AI_EXTENSIONS],
    art: <JournalArt />,
    tint: "bg-journal-soft",
  },
  {
    title: "Calendar",
    description: "An .ics file",
    extensions: [".ics"],
    art: <CalendarArt />,
    tint: "bg-calendar-soft",
  },
  {
    title: "Expenses",
    description: "CSV, Excel or receipts",
    extensions: [".csv", ".xlsx", ...AI_EXTENSIONS],
    art: <ExpensesArt />,
    tint: "bg-expense-soft",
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
              art={<PlanetArt />}
              tint="bg-highlight"
              disabled={isReading}
              onClick={onLoadSample}
            />
          </li>
        )}
        {FILE_STARTERS.map(({ title, description, extensions, art, tint }) => (
          <li key={title}>
            <StarterCard
              title={title}
              description={description}
              art={art}
              tint={tint}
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
  art: ReactNode;
  tint: string;
  disabled: boolean;
  onClick: () => void;
}

function StarterCard({ title, description, art, tint, disabled, onClick }: StarterCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group flex h-full w-full flex-col justify-between gap-5 rounded-card p-4 text-left disabled:cursor-not-allowed disabled:opacity-60 sm:p-5 ${tint}`}
    >
      <span className="flex w-full items-start justify-between">
        {art}
        <span className="flex size-9 items-center justify-center rounded-full bg-surface/70 transition-colors group-hover:bg-ink group-hover:text-surface max-sm:hidden">
          <ArrowUpRight aria-hidden="true" className="size-4.5" />
        </span>
      </span>
      <span>
        <span className="block text-lg leading-snug font-medium">{title}</span>
        <span className="block text-sm text-ink/75">{description}</span>
      </span>
    </button>
  );
}
