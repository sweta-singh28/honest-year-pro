import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import type { Insight } from "@/lib/types";
import { InsightDetail } from "./insight-detail";
import { INSIGHT_KIND_STYLES, insightLink } from "./insight-kinds";
import { Panel } from "./panel";

/** Every insight on the dark card, the chosen one in full beside it. The address remembers which one is open. */
export function InsightBrowser({ insights }: { insights: Insight[] }) {
  const chosenId = useSearchParams().get("show");
  const detailRef = useRef<HTMLDivElement>(null);
  const ordered = INSIGHT_KIND_STYLES.flatMap((style) =>
    insights.filter((insight) => insight.kind === style.kind).map((insight) => ({ insight, style })),
  );
  const chosen = insights.find((insight) => insight.id === chosenId) ?? ordered[0]?.insight;
  if (!chosen) return null;

  const choose = (id: string) => {
    window.history.replaceState(null, "", insightLink(id));
    detailRef.current?.focus();
  };

  return (
    <>
      <Panel title="Pick an insight" isDark>
        <ul className="-mx-2 space-y-1">
          {ordered.map(({ insight, style: { label, Icon } }) => (
            <li key={insight.id}>
              <button
                type="button"
                aria-current={insight.id === chosen.id}
                onClick={() => choose(insight.id)}
                className="flex w-full gap-3 rounded-xl p-3 text-left transition-colors hover:bg-surface/12 aria-[current=true]:bg-highlight aria-[current=true]:text-ink"
              >
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} />
                <span>
                  <span
                    className={`block leading-snug font-medium ${insight.status === "dismissed" ? "line-through" : ""}`}
                  >
                    {insight.title}
                  </span>
                  <span className="text-sm opacity-75">
                    {label}, {insight.status === "dismissed" ? "not used" : `${insight.evidenceIds.length} entries`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      <div
        ref={detailRef}
        tabIndex={-1}
        aria-label="Chosen insight"
        role="region"
        className="min-w-0 scroll-mt-24 outline-none lg:col-span-3"
      >
        <InsightDetail key={chosen.id} insight={chosen} />
      </div>
    </>
  );
}
