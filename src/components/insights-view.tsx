"use client";

import { RefreshCw, ShieldCheck } from "lucide-react";
import { useMemo } from "react";
import { monthlyStats } from "@/lib/evidence";
import type { Analysis, Insight } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { YearOrbit } from "./art";
import { useCitedEntries } from "./citations";
import { InsightBrowser } from "./insight-browser";
import { INSIGHT_KIND_STYLES } from "./insight-kinds";
import { NumberCard } from "./number-card";
import { ASK_CHAT_ID } from "./open-ask";
import { Panel } from "./panel";
import { SparkBars } from "./spark-bars";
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
        <section className="hero relative flex min-h-96 flex-col items-start justify-end overflow-hidden p-6 sm:p-10">
          <YearOrbit className="absolute -top-6 right-6 size-96 max-md:hidden" />
          <h1 className="relative max-w-xl text-4xl leading-tight font-medium sm:text-5xl">
            What did {profile.year} really say?
          </h1>
          <p className="relative mt-3 mb-6 text-lg">Every insight comes with the entries that prove it.</p>
          <Button onClick={findInsights} isBusy={isPending} variant="bright">
            {`Find insights in ${selected.length} entries`}
          </Button>
          {requestStatus}
        </section>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {INSIGHT_KIND_STYLES.map(({ kind, title, meaning, Icon, tile }) => (
            <li key={kind} className={`flex items-center gap-4 rounded-card p-5 ${tile}`}>
              <Icon aria-hidden="true" className="size-7 shrink-0" strokeWidth={1.75} />
              <div>
                <h2 className="text-lg leading-tight font-medium">{title}</h2>
                <p className="text-sm text-ink/75">{meaning}</p>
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
      <div className="grid gap-4 lg:grid-cols-4">
        <section className="hero relative flex min-h-60 items-end overflow-hidden p-5 sm:p-7 lg:col-span-2">
          <YearOrbit className="absolute -top-12 -right-10 size-60 max-xl:hidden" />
          <p className="relative max-w-md text-2xl leading-tight font-medium tracking-tight text-balance sm:text-3xl">
            {analysis.headline}
          </p>
        </section>
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {INSIGHT_KIND_STYLES.map((style) => (
            <KindCard
              key={style.kind}
              style={style}
              insights={analysis.insights.filter((insight) => insight.kind === style.kind)}
            />
          ))}
          <StrongCard insights={analysis.insights} />
        </div>

        <InsightBrowser insights={analysis.insights} />

        {analysis.gaps.length > 0 && (
          <Panel title="What your data can't tell you" isWide>
            <ul className="list-disc space-y-1.5 pl-5">
              {analysis.gaps.map((gap) => (
                <li key={gap}>{gap}</li>
              ))}
            </ul>
          </Panel>
        )}
        <section className="flex flex-col justify-between gap-6 rounded-card bg-highlight p-5 lg:col-span-2">
          <h2 className="text-2xl leading-tight font-medium">Turn this into a better {profile.year + 1}</h2>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/plan">Build a plan</ButtonLink>
            <Button variant="light" popoverTarget={ASK_CHAT_ID}>
              Ask about your year
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

interface KindCardProps {
  style: (typeof INSIGHT_KIND_STYLES)[number];
  insights: Insight[];
}

/** How many insights of one kind there are, and when in the year their proof falls. */
function KindCard({ style: { title, meaning, Icon, tint }, insights }: KindCardProps) {
  const { profile } = useYear().state;
  const cited = useCitedEntries(insights.flatMap((insight) => insight.evidenceIds));
  const months = useMemo(() => monthlyStats(cited, profile.year), [cited, profile.year]);
  return (
    <NumberCard label={title} value={String(insights.length)} note={meaning} Icon={Icon} tint={tint}>
      <SparkBars values={months.map((stats) => stats.total)} />
    </NumberCard>
  );
}

/** One dot for each insight, filled when its evidence is strong. */
function StrongCard({ insights }: { insights: Insight[] }) {
  const strong = insights.filter((insight) => insight.strength === "strong").length;
  return (
    <NumberCard
      label="Strong evidence"
      value={`${strong}/${insights.length}`}
      note="Well proven"
      Icon={ShieldCheck}
      tint="green"
    >
      <div aria-hidden="true" className="flex max-w-24 flex-wrap justify-end gap-1.5">
        {insights.map((insight, index) => (
          <span key={insight.id} className={`size-3 rounded-full ${index < strong ? "bg-calendar" : "bg-ink/15"}`} />
        ))}
      </div>
    </NumberCard>
  );
}
