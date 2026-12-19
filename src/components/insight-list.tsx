import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Insight } from "@/lib/types";
import { IconTile } from "./icon-tile";
import { insightKindStyle, insightLink } from "./insight-kinds";
import { StrengthLabel } from "./ui";

/** The findings in short. Each one opens the full insight with its evidence. */
export function InsightList({ insights }: { insights: Insight[] }) {
  return (
    <ul className="-mx-2">
      {insights.map((insight) => {
        const { label, Icon } = insightKindStyle(insight.kind);
        return (
          <li key={insight.id}>
            <Link
              href={insightLink(insight.id)}
              className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-sunken"
            >
              <IconTile Icon={Icon} />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-medium">{insight.title}</span>
                <span className="text-sm text-muted">
                  {label}, {insight.evidenceIds.length} entries
                </span>
              </span>
              <span className="max-sm:hidden">
                <StrengthLabel strength={insight.strength} />
              </span>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
