"use client";

import type { Analysis, Insight } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { InsightItem } from "./insight-item";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const GROUPS: { kind: Insight["kind"]; title: string; meaning: string }[] = [
  { kind: "turning_point", title: "Turning points", meaning: "Moments after which the year looked different" },
  { kind: "pattern", title: "Patterns", meaning: "What kept repeating" },
  { kind: "blind_spot", title: "Blind spots", meaning: "What you may not have noticed" },
];

export function InsightsView() {
  const { state, dispatch } = useYear();
  const { selected, omitted } = useAiEntries();
  const { send, isPending, error } = useRequest<Analysis>("/api/analyze");
  const { analysis, isAnalysisStale, profile } = state;

  const findInsights = async () => {
    const result = await send({ profile, entries: selected });
    if (result) dispatch({ type: "analyzed", analysis: result });
  };

  return (
    <>
      <PageHeader title="Insights">
        {analysis?.headline ??
          "Gemini reads your entries together and looks for turning points, patterns and blind spots. Each one shows the entries it rests on."}
      </PageHeader>

      {isAnalysisStale && (
        <div className="mb-5">
          <Notice>Your entries changed after these insights were written. Find insights again to update them.</Notice>
        </div>
      )}
      <Button onClick={findInsights} isBusy={isPending} variant={analysis && !isAnalysisStale ? "secondary" : "primary"}>
        {analysis ? "Find insights again" : `Find insights in ${selected.length} entries`}
      </Button>
      {omitted > 0 && (
        <p className="mt-2 text-sm text-warn">
          {omitted} of the smallest expenses won&apos;t be read, to stay within limits.
        </p>
      )}
      <Progress isActive={isPending}>Reading your year. This can take up to a minute.</Progress>
      <ErrorMessage>{error}</ErrorMessage>

      {analysis && (
        <>
          {GROUPS.map(({ kind, title, meaning }) => {
            const insights = analysis.insights.filter((insight) => insight.kind === kind);
            if (insights.length === 0) return null;
            return (
              <section key={kind} className="mt-12">
                <h2 className="text-xl font-semibold">{title}</h2>
                <p className="text-muted">{meaning}</p>
                <div className="mt-4 divide-y divide-line border-y border-line">
                  {insights.map((insight) => (
                    <InsightItem key={insight.id} insight={insight} />
                  ))}
                </div>
              </section>
            );
          })}
          {analysis.gaps.length > 0 && (
            <section className="mt-12 max-w-3xl">
              <h2 className="text-xl font-semibold">What your data can&apos;t tell you</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {analysis.gaps.map((gap) => (
                  <li key={gap}>{gap}</li>
                ))}
              </ul>
            </section>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/ask">Ask about your year</ButtonLink>
            <ButtonLink href="/plan" variant="secondary">
              Build a plan
            </ButtonLink>
          </div>
        </>
      )}
    </>
  );
}
