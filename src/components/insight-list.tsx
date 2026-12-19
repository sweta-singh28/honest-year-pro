import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Insight } from "@/lib/types";
import { IconTile } from "./icon-tile";
import { insightKindStyle } from "./insight-kinds";
import { StrengthLabel } from "./ui";

/** The findings in short. Each one opens the full insight with its evidence. */
export function InsightList({ insights }: { insights: Insight[] }) {
  return (
    <ul className="-mx-2 space-y-1">
      {insights.map((insight) => {
        const { label, Icon, tone } = insightKindStyle(insight.kind);
        return (
          <li key={insight.id}>
            <Link
              href={`/insights#${insight.id}`}
              className="group flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-sunken"
            >
              <IconTile Icon={Icon} tone={tone} />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-medium">{insight.title}</span>
                <span className="text-sm text-muted">
                  {label}, {insight.evidenceIds.length} entries
                </span>
              </span>
              <span className="max-sm:hidden">
                <StrengthLabel strength={insight.strength} />
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
