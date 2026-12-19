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
      <section className={`rounded-card p-6 sm:p-10 ${analysis ? "bg-surface" : "bg-accent"}`}>
        <PageHeader title={analysis ? "Insights" : "What did this year really say?"} isOnYellow={!analysis}>
          {analysis?.headline ??
            "Gemini reads your entries together and looks for turning points, patterns and blind spots. Each one shows the entries it rests on."}
        </PageHeader>
        {isAnalysisStale && (
          <div className="mb-5">
            <Notice>Your entries changed after these insights were written. Find insights again to update them.</Notice>
          </div>
        )}
        <Button onClick={findInsights} isBusy={isPending} variant={analysis ? "secondary" : "strong"}>
          {analysis ? "Find insights again" : `Find insights in ${selected.length} entries`}
        </Button>
        {omitted > 0 && (
          <p className="mt-3 text-sm">{omitted} of the smallest expenses won&apos;t be read, to stay within limits.</p>
        )}
        <Progress isActive={isPending}>Reading your year. This can take up to a minute.</Progress>
        <ErrorMessage>{error}</ErrorMessage>
      </section>

      {analysis && (
        <>
          {GROUPS.map(({ kind, title, meaning }) => {
            const insights = analysis.insights.filter((insight) => insight.kind === kind);
            if (insights.length === 0) return null;
            return (
              <section key={kind} className="mt-12 grid gap-x-8 gap-y-4 xl:grid-cols-[14rem_1fr]">
                <div className="xl:pt-6">
                  <h2 className="text-2xl">{title}</h2>
                  <p className="mt-1 text-muted">{meaning}</p>
                </div>
                <div className="space-y-4">
                  {insights.map((insight) => (
                    <InsightItem key={insight.id} insight={insight} />
                  ))}
                </div>
              </section>
            );
          })}
          {analysis.gaps.length > 0 && (
            <section className="mt-12 grid gap-x-8 gap-y-4 xl:grid-cols-[14rem_1fr]">
              <h2 className="text-2xl xl:pt-6">What your data can&apos;t tell you</h2>
              <ul className="card list-disc space-y-3 pl-10 sm:pl-12">
                {analysis.gaps.map((gap) => (
                  <li key={gap}>{gap}</li>
                ))}
              </ul>
            </section>
          )}
          <div className="mt-10 flex flex-wrap gap-3 xl:pl-64">
            <ButtonLink href="/plan">Build a plan</ButtonLink>
            <ButtonLink href="/ask" variant="secondary">
              Ask about your year
            </ButtonLink>
          </div>
        </>
      )}
    </>
  );
}
