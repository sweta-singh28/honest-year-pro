import type { Metadata } from "next";
import { Suspense } from "react";
import { InsightsView } from "@/components/insights-view";

export const metadata: Metadata = { title: "Insights" };

/** The open insight is read from the address, which is only known in the browser. */
export default function InsightsPage() {
  return (
    <Suspense>
      <InsightsView />
    </Suspense>
  );
}
