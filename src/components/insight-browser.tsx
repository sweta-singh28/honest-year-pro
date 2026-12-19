import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import type { Insight } from "@/lib/types";
import { InsightDetail } from "./insight-detail";
import { INSIGHT_KIND_STYLES, insightLink } from "./insight-kinds";

/** Every insight on the left, the chosen one in full on the right. The address remembers which one is open. */
export function InsightBrowser({ insights }: { insights: Insight[] }) {
  const chosenId = useSearchParams().get("show");
  const detailRef = useRef<HTMLDivElement>(null);
  const groups = INSIGHT_KIND_STYLES.map((style) => ({
    ...style,
    insights: insights.filter((insight) => insight.kind === style.kind),
  })).filter((group) => group.insights.length > 0);
  const chosen = insights.find((insight) => insight.id === chosenId) ?? groups[0]?.insights[0];
  if (!chosen) return null;

  const choose = (id: string) => {
    window.history.replaceState(null, "", insightLink(id));
    detailRef.current?.focus();
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="card space-y-5">
        {groups.map(({ kind, title, meaning, insights: group }) => (
          <section key={kind}>
            <h2 className="font-medium">{title}</h2>
            <p className="mb-2 text-sm text-muted">{meaning}</p>
            <ul className="space-y-1.5">
              {group.map((insight) => (
                <li key={insight.id}>
                  <button
                    type="button"
                    aria-current={insight.id === chosen.id}
                    onClick={() => choose(insight.id)}
                    className="w-full rounded-xl bg-sunken px-4 py-3 text-left transition-colors hover:bg-tonal aria-[current=true]:bg-highlight"
                  >
                    <span
                      className={`block leading-snug font-medium ${insight.status === "dismissed" ? "line-through" : ""}`}
                    >
                      {insight.title}
                    </span>
                    <span className="text-sm text-ink/75">
                      {insight.status === "dismissed" ? "Not used" : `${insight.evidenceIds.length} entries`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div
        ref={detailRef}
        tabIndex={-1}
        aria-label="Chosen insight"
        role="region"
        className="scroll-mt-24 outline-none"
      >
        <InsightDetail key={chosen.id} insight={chosen} />
      </div>
    </div>
  );
}
