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
import { Accent, Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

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
          <Button onClick={findInsights} isBusy={isPending} variant="light">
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
        title={
          <>
            What {profile.year} <Accent>really</Accent> said
          </>
        }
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
      <div className="ember p-6 sm:p-10">
        <p className="max-w-3xl text-2xl leading-tight font-medium tracking-tight text-balance sm:text-4xl">
          {analysis.headline}
        </p>
      </div>

      {INSIGHT_KIND_STYLES.map((style) => (
        <InsightGroup
          key={style.kind}
          style={style}
          insights={analysis.insights.filter((insight) => insight.kind === style.kind)}
        />
      ))}
      {analysis.gaps.length > 0 && <Gaps gaps={analysis.gaps} />}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/plan">Build a plan</ButtonLink>
        <ButtonLink href="/ask" variant="light">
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
    <section className="mt-12">
      <div className="mb-5 flex items-center gap-4">
        <IconTile Icon={Icon} tone={tone} />
        <div>
          <h2 className="text-2xl leading-tight font-medium">{title}</h2>
          <p className="text-sm text-ink/80">{meaning}</p>
        </div>
      </div>
      {/* Cards in a row share a height until one is opened, so its neighbour doesn't stretch with it. */}
      <div className="stagger grid gap-4 has-[[aria-expanded=true]]:items-start lg:grid-cols-2">
        {insights.map((insight) => (
          <InsightItem key={insight.id} insight={insight} />
        ))}
      </div>
    </section>
  );
}

function Gaps({ gaps }: { gaps: string[] }) {
  return (
    <section className="card mt-12">
      <div className="mb-4 flex items-center gap-3">
        <IconTile Icon={CircleQuestionMark} tone={TONES.grey} />
        <h2 className="text-2xl leading-tight font-medium">What your data can&apos;t tell you</h2>
      </div>
      <ul className="grid list-disc gap-x-10 gap-y-2 pl-5 lg:grid-cols-2">
        {gaps.map((gap) => (
          <li key={gap}>{gap}</li>
        ))}
      </ul>
    </section>
  );
}
