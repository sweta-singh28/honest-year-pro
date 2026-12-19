import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import type { Insight } from "@/lib/types";
import { InsightDetail } from "./insight-detail";
import { INSIGHT_KIND_STYLES, insightLink } from "./insight-kinds";

const GAPS_ID = "gaps";

/** One line for each insight. Opening one closes the last, and the address remembers which one is open. */
export function InsightAccordion({ insights, gaps }: { insights: Insight[]; gaps: string[] }) {
  const openId = useSearchParams().get("show");
  const toggle = (id: string) =>
    window.history.replaceState(null, "", openId === id ? window.location.pathname : insightLink(id));

  return (
    <ul className="card mt-4 divide-y divide-line py-1! sm:px-7!">
      {INSIGHT_KIND_STYLES.flatMap(({ kind, label }) =>
        insights
          .filter((insight) => insight.kind === kind)
          .map((insight) => (
            <Row
              key={insight.id}
              id={insight.id}
              title={insight.title}
              note={insight.status === "dismissed" ? "Not used" : label}
              isOpen={insight.id === openId}
              isStruck={insight.status === "dismissed"}
              onToggle={toggle}
            >
              <InsightDetail insight={insight} />
            </Row>
          )),
      )}
      {gaps.length > 0 && (
        <Row
          id={GAPS_ID}
          title="What your data can't tell you"
          note="Gaps"
          isOpen={openId === GAPS_ID}
          onToggle={toggle}
        >
          <ul className="max-w-3xl list-disc space-y-1.5 pl-5">
            {gaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </Row>
      )}
    </ul>
  );
}

interface RowProps {
  id: string;
  title: string;
  note: string;
  isOpen: boolean;
  isStruck?: boolean;
  onToggle: (id: string) => void;
  children: ReactNode;
}

function Row({ id, title, note, isOpen, isStruck = false, onToggle, children }: RowProps) {
  const panelId = `insight-${id}`;
  return (
    <li>
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(id)}
          className="group flex min-h-16 w-full items-center gap-4 py-4 text-left"
        >
          <span
            className={`grow text-lg leading-snug font-medium group-hover:underline group-hover:underline-offset-4 ${isStruck ? "text-muted line-through" : ""}`}
          >
            {title}
          </span>
          <span className="shrink-0 text-sm text-muted max-sm:hidden">{note}</span>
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
