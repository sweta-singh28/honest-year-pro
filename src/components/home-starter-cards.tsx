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
  },
  {
    title: "Calendar",
    description: "An .ics file",
    extensions: [".ics"],
    art: <CalendarArt />,
  },
  {
    title: "Expenses",
    description: "CSV, Excel or receipts",
    extensions: [".csv", ".xlsx", ...AI_EXTENSIONS],
    art: <ExpensesArt />,
  },
];

interface HomeStarterCardsProps {
  isReading: boolean;
  onLoadSample: () => void;
  onChooseFiles: (extensions: readonly string[]) => void;
}

export function HomeStarterCards({ isReading, onLoadSample, onChooseFiles }: HomeStarterCardsProps) {
  return (
    <section aria-label="Ways to start">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <li>
          <StarterCard
            title="Load sample year"
            description="The 2026 of Asha, a fictional designer"
            art={<PlanetArt />}
            isMain
            disabled={isReading}
            onClick={onLoadSample}
          />
        </li>
        {FILE_STARTERS.map(({ title, description, extensions, art }) => (
          <li key={title}>
            <StarterCard
              title={title}
              description={description}
              art={art}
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
  /** The quickest way in, in the loud colour. */
  isMain?: boolean;
  disabled: boolean;
  onClick: () => void;
}

function StarterCard({ title, description, art, isMain = false, disabled, onClick }: StarterCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group flex h-full w-full flex-col justify-between gap-5 rounded-card p-4 text-left disabled:cursor-not-allowed disabled:opacity-60 sm:p-5 ${isMain ? "bg-highlight" : "bg-surface"}`}
    >
      <span className="flex w-full items-start justify-between">
        {art}
        <span className="flex size-9 items-center justify-center rounded-full bg-ink/8 transition-colors group-hover:bg-ink group-hover:text-surface max-sm:hidden">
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
