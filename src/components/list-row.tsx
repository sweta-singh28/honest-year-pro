import { ChevronDown } from "lucide-react";
import { useId, type ReactNode } from "react";

interface ListRowProps {
  title: string;
  /** A word or two on the right, such as the kind of insight. */
  note: string;
  isOpen: boolean;
  isStruck?: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** One line of a list that opens to show the rest. Goes inside a "row-list". */
export function ListRow({ title, note, isOpen, isStruck = false, onToggle, children }: ListRowProps) {
  const panelId = useId();
  return (
    <li>
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex min-h-16 w-full items-center gap-4 py-4 text-left"
        >
          <span
            className={`grow text-lg leading-snug font-medium group-hover:underline group-hover:underline-offset-4 ${isStruck ? "text-muted line-through" : ""}`}
          >
            {title}
          </span>
          <span className="shrink-0 text-sm text-muted tabular-nums max-sm:hidden">{note}</span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tonal transition-colors group-aria-expanded:bg-highlight">
            <ChevronDown aria-hidden="true" className="size-4.5 group-aria-expanded:rotate-180" />
          </span>
        </button>
      </h2>
      <div id={panelId} hidden={!isOpen} className="pb-6">
        {isOpen && children}
      </div>
    </li>
  );
}
