import { CalendarDays, CirclePlay, NotebookPen, ReceiptText, type LucideIcon } from "lucide-react";
import { AI_EXTENSIONS } from "@/lib/parse";
import { IconTile } from "./icon-tile";
import { TONES, type Tone } from "./kinds";

const YELLOW: Tone = {
  tile: "bg-accent text-ink",
  wash: "bg-accent-soft",
  text: "text-ink",
  stroke: "stroke-accent",
  color: "var(--color-accent)",
};

const FILE_STARTERS = [
  {
    title: "Journals and notes",
    description: "Text, Word or PDF files, or photos of pages",
    extensions: [".md", ".txt", ".docx", ...AI_EXTENSIONS],
    Icon: NotebookPen,
    tone: TONES.blue,
  },
  {
    title: "Calendar",
    description: "An .ics file from Google Calendar or Outlook",
    extensions: [".ics"],
    Icon: CalendarDays,
    tone: TONES.green,
  },
  {
    title: "Expenses",
    description: "CSV or Excel files, or photos of receipts",
    extensions: [".csv", ".xlsx", ...AI_EXTENSIONS],
    Icon: ReceiptText,
    tone: TONES.orange,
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
    <section aria-labelledby="starters" className="pt-4">
      <h2 id="starters" className="mb-3 text-lg font-medium">
        {hasYear ? "Add more" : "Start with"}
      </h2>
      <ul className={`grid gap-3 ${hasYear ? "sm:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4"}`}>
        {!hasYear && (
          <StarterCard
            title="Load sample year"
            description="The fictional 2026 of Asha, a product designer in Pune"
            Icon={CirclePlay}
            tone={YELLOW}
            isDisabled={isReading}
            onClick={onLoadSample}
          />
        )}
        {FILE_STARTERS.map(({ extensions, ...card }) => (
          <StarterCard key={card.title} {...card} isDisabled={isReading} onClick={() => onChooseFiles(extensions)} />
        ))}
      </ul>
    </section>
  );
}

interface StarterCardProps {
  title: string;
  description: string;
  Icon: LucideIcon;
  tone: Tone;
  isDisabled: boolean;
  onClick: () => void;
}

function StarterCard({ title, description, Icon, tone, isDisabled, onClick }: StarterCardProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={isDisabled}
        className={`flex h-full w-full items-start gap-4 rounded-card p-5 text-left transition-shadow duration-200 ease-emphasized hover:shadow-float disabled:cursor-not-allowed disabled:opacity-60 xl:flex-col ${tone.wash}`}
      >
        <IconTile Icon={Icon} tone={tone} />
        <span>
          <span className="block font-medium">{title}</span>
          <span className="mt-1 block text-sm text-muted">{description}</span>
        </span>
      </button>
    </li>
  );
}
