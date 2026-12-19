"use client";

import { CircleQuestionMark, RefreshCw } from "lucide-react";
import type { Analysis, Insight } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { IconTile } from "./icon-tile";
import { InsightCardIntro } from "./insight-card-intro";
import { InsightItem } from "./insight-item";
import { INSIGHT_KIND_STYLES } from "./insight-kinds";
import { TONES } from "./kinds";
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
      <InsightCardIntro
        action={
          <Button onClick={findInsights} isBusy={isPending} variant="strong">
            {`Find insights in ${selected.length} entries`}
          </Button>
        }
      >
        {requestStatus}
      </InsightCardIntro>
    );
  }

  return (
    <>
      <PageHeader
        title="Insights"
        actions={
          <Button onClick={findInsights} isBusy={isPending} variant="secondary">
            <RefreshCw aria-hidden="true" />
            Find insights again
          </Button>
        }
      >
        What {profile.year} adds up to. Every insight shows the entries it rests on, and you can argue with it.
      </PageHeader>
      <div className="has-[p]:mb-5">{requestStatus}</div>
      {isAnalysisStale && (
        <div className="mb-4">
          <Notice>Your entries changed after these insights were written. Find insights again to update them.</Notice>
        </div>
      )}
      <p className="rounded-card bg-accent px-5 py-4 text-xl leading-snug sm:px-6 sm:py-5">{analysis.headline}</p>

      {INSIGHT_KIND_STYLES.map((style) => (
        <InsightGroup
          key={style.kind}
          style={style}
          insights={analysis.insights.filter((insight) => insight.kind === style.kind)}
        />
      ))}
      {analysis.gaps.length > 0 && <Gaps gaps={analysis.gaps} />}

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/plan">Build a plan</ButtonLink>
        <ButtonLink href="/ask" variant="secondary">
          Ask about your year
        </ButtonLink>
      </div>
    </>
  );
}

interface InsightGroupProps {
  style: (typeof INSIGHT_KIND_STYLES)[number];
  insights: Insight[];
}

function InsightGroup({ style: { title, meaning, Icon, tone }, insights }: InsightGroupProps) {
  if (insights.length === 0) return null;
  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center gap-3">
        <IconTile Icon={Icon} tone={tone} />
        <div>
          <h2 className="text-lg leading-tight font-medium">{title}</h2>
          <p className="text-sm text-muted">{meaning}</p>
        </div>
        <p className="ml-auto text-sm whitespace-nowrap text-muted tabular-nums">{insights.length} found</p>
      </div>
      {/* Cards in a row share a height until one is opened, so its neighbour doesn't stretch with it. */}
      <div className="grid gap-4 has-[[aria-expanded=true]]:items-start lg:grid-cols-2">
        {insights.map((insight) => (
          <InsightItem key={insight.id} insight={insight} />
        ))}
      </div>
    </section>
  );
}

function Gaps({ gaps }: { gaps: string[] }) {
  return (
    <section className="mt-8 rounded-card border border-dashed border-control bg-sunken p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <IconTile Icon={CircleQuestionMark} tone={TONES.grey} />
        <div>
          <h2 className="text-lg leading-tight font-medium">What your data can&apos;t tell you</h2>
          <p className="text-sm text-muted">Too little evidence to say either way</p>
        </div>
      </div>
      <ul className="grid list-disc gap-x-10 gap-y-2 pl-5 lg:grid-cols-2">
        {gaps.map((gap) => (
          <li key={gap}>{gap}</li>
        ))}
      </ul>
    </section>
  );
}
