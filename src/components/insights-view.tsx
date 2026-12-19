"use client";

import { RefreshCw } from "lucide-react";
import type { Analysis } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { InsightAccordion } from "./insight-accordion";
import { LeadCard } from "./lead-card";
import { Button, ButtonLink, ErrorMessage, Notice, Progress } from "./ui";

export function InsightsView() {
  const { state, dispatch } = useYear();
  const { selected, omitted } = useAiEntries();
  const { send, isPending, error } = useRequest<Analysis>("/api/analyze");
  const { analysis, isAnalysisStale, profile } = state;

  const findInsights = async () => {
    const result = await send({ profile, entries: selected });
    if (result) dispatch({ type: "analyzed", analysis: result });
  };

  const requestStatus = (
    <>
      {omitted > 0 && (
        <p className="mt-3 text-sm">{omitted} of the smallest expenses won&apos;t be read, to stay within limits.</p>
      )}
      <Progress isActive={isPending}>Reading your year. This can take up to a minute.</Progress>
      {error && (
        <div className="composer mt-4 px-4 pb-3">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </>
  );

  if (!analysis) {
    return (
      <LeadCard title={`What did ${profile.year} really say?`}>
        <Button onClick={findInsights} isBusy={isPending} variant="bright">
          {`Find insights in ${selected.length} entries`}
        </Button>
        {requestStatus}
      </LeadCard>
    );
  }

  return (
    <>
      <LeadCard title={analysis.headline}>
        <Button onClick={findInsights} isBusy={isPending} variant="light">
          <RefreshCw aria-hidden="true" />
          Find insights again
        </Button>
        {requestStatus}
      </LeadCard>
      {isAnalysisStale && (
        <div className="mt-4">
          <Notice>Your entries changed. Find insights again to update these.</Notice>
        </div>
      )}
      <InsightAccordion insights={analysis.insights} gaps={analysis.gaps} />
      <div className="mt-5">
        <ButtonLink href="/plan">Build a plan</ButtonLink>
      </div>
    </>
  );
}
