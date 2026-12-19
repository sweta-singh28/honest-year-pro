import { useSearchParams } from "next/navigation";
import type { Insight } from "@/lib/types";
import { InsightDetail } from "./insight-detail";
import { INSIGHT_KIND_STYLES, insightLink } from "./insight-kinds";
import { ListRow } from "./list-row";

const GAPS_ID = "gaps";

/** One line for each insight. Opening one closes the last, and the address remembers which one is open. */
export function InsightAccordion({ insights, gaps }: { insights: Insight[]; gaps: string[] }) {
  const openId = useSearchParams().get("show");
  const toggle = (id: string) =>
    window.history.replaceState(null, "", openId === id ? window.location.pathname : insightLink(id));

  return (
    <ul className="row-list mt-4">
      {INSIGHT_KIND_STYLES.flatMap(({ kind, label }) =>
        insights
          .filter((insight) => insight.kind === kind)
          .map((insight) => (
            <ListRow
              key={insight.id}
              title={insight.title}
              note={insight.status === "dismissed" ? "Not used" : label}
              isOpen={insight.id === openId}
              isStruck={insight.status === "dismissed"}
              onToggle={() => toggle(insight.id)}
            >
              <InsightDetail insight={insight} />
            </ListRow>
          )),
      )}
      {gaps.length > 0 && (
        <ListRow
          title="What your data can't tell you"
          note="Gaps"
          isOpen={openId === GAPS_ID}
          onToggle={() => toggle(GAPS_ID)}
        >
          <ul className="max-w-3xl list-disc space-y-1.5 pl-5">
            {gaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </ListRow>
      )}
    </ul>
  );
}
