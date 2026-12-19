import Link from "next/link";
import type { Insight } from "@/lib/types";
import { insightKindStyle } from "./insight-kinds";
import { StrengthLabel } from "./ui";

/** The findings as rows that can be compared. Each title opens the full insight with its evidence. */
export function InsightTable({ insights }: { insights: Insight[] }) {
  return (
    <table className="w-full text-left">
      <thead className="text-sm text-muted">
        <tr className="border-b border-line">
          <th scope="col" className="pb-2 font-normal">
            Finding
          </th>
          <th scope="col" className="pb-2 font-normal max-md:hidden">
            Type
          </th>
          <th scope="col" className="pb-2 font-normal max-sm:hidden">
            Evidence
          </th>
          <th scope="col" className="pb-2 text-right font-normal">
            Entries
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {insights.map((insight) => (
          <tr key={insight.id} className="hover:bg-sunken">
            <td className="py-3 pr-4">
              <Link href={`/insights#${insight.id}`} className="hover:underline hover:underline-offset-4">
                {insight.title}
              </Link>
            </td>
            <td className="py-3 pr-4 text-sm whitespace-nowrap text-muted max-md:hidden">
              {insightKindStyle(insight.kind).label}
            </td>
            <td className="py-3 pr-4 max-sm:hidden">
              <StrengthLabel strength={insight.strength} />
            </td>
            <td className="py-3 text-right tabular-nums">{insight.evidenceIds.length}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
