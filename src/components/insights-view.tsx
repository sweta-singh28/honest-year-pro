"use client";

import { RefreshCw } from "lucide-react";
import type { Analysis } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { IconTile } from "./icon-tile";
import { InsightBrowser } from "./insight-browser";
import { INSIGHT_KIND_STYLES } from "./insight-kinds";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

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
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );

  if (!analysis) {
    return (
      <>
        <section className="hero flex min-h-80 flex-col items-start justify-end p-6 sm:p-10">
          <h1 className="max-w-2xl text-4xl leading-tight font-medium sm:text-5xl">
            What did {profile.year} really say?
          </h1>
          <p className="mt-3 mb-6 text-lg">Every insight comes with the entries that prove it.</p>
          <Button onClick={findInsights} isBusy={isPending} variant="bright">
            {`Find insights in ${selected.length} entries`}
          </Button>
          {requestStatus}
        </section>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {INSIGHT_KIND_STYLES.map(({ kind, title, meaning, Icon }) => (
            <li key={kind} className="card flex items-center gap-4">
              <IconTile Icon={Icon} />
              <div>
                <h2 className="font-medium">{title}</h2>
                <p className="text-sm text-muted">{meaning}</p>
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={`What ${profile.year} really said`}
        actions={
          <Button onClick={findInsights} isBusy={isPending} variant="light">
            <RefreshCw aria-hidden="true" />
            Find insights again
          </Button>
        }
      />
      <div className="has-[p]:mb-5">{requestStatus}</div>
      {isAnalysisStale && (
        <div className="mb-4">
          <Notice>Your entries changed. Find insights again to update these.</Notice>
        </div>
      )}
      <p className="hero mb-4 p-5 text-xl leading-snug font-medium tracking-tight text-balance sm:p-7 sm:text-2xl">
        {analysis.headline}
      </p>
      <InsightBrowser insights={analysis.insights} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
        {analysis.gaps.length > 0 && <Gaps gaps={analysis.gaps} />}
        <section className="card flex flex-col justify-between gap-4 lg:w-72">
          <h2 className="text-lg font-medium">What&apos;s next?</h2>
          <div className="flex flex-col gap-2">
            <ButtonLink href="/plan">Build a plan</ButtonLink>
            <ButtonLink href="/ask" variant="secondary">
              Ask about your year
            </ButtonLink>
          </div>
        </section>
      </div>
    </>
  );
}

function Gaps({ gaps }: { gaps: string[] }) {
  return (
    <section className="card">
      <h2 className="mb-2 text-lg font-medium">What your data can&apos;t tell you</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        {gaps.map((gap) => (
          <li key={gap}>{gap}</li>
        ))}
      </ul>
    </section>
  );
}
