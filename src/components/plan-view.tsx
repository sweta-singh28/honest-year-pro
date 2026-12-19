"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, type Goal, type Plan } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const DEFAULT_HOURS = 4;

export function PlanView() {
  const { state, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<Plan>("/api/plan");
  const [hoursPerWeek, setHoursPerWeek] = useState(DEFAULT_HOURS);
  const [focus, setFocus] = useState("");
  const { analysis, plan, profile } = state;

  if (!analysis) {
    return (
      <>
        <PageHeader title={`Plan for ${profile.year + 1}`}>
          Your plan is built from your insights, so you need those first.
        </PageHeader>
        <ButtonLink href="/insights">Find insights</ButtonLink>
      </>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await send({ profile, entries: selected, insights: analysis.insights, hoursPerWeek, focus });
    if (result) dispatch({ type: "planned", plan: result });
  };

  return (
    <>
      <PageHeader title={`Plan for ${profile.year + 1}`}>
        A few goals that come from this year&apos;s insights and fit the time you really have. Insights you dismissed
        are left out.
      </PageHeader>

      <form onSubmit={submit} className="mb-10 grid gap-4 sm:grid-cols-[12rem_1fr]">
        <div>
          <label className="label" htmlFor="hours">
            Spare hours a week
          </label>
          <input
            id="hours"
            type="number"
            min={1}
            max={60}
            required
            className="field"
            value={Number.isNaN(hoursPerWeek) ? "" : hoursPerWeek}
            onChange={(event) => setHoursPerWeek(event.target.valueAsNumber)}
          />
        </div>
        <div>
          <label className="label" htmlFor="focus">
            Anything you want it to focus on? (optional)
          </label>
          <input
            id="focus"
            className="field"
            maxLength={LIMITS.question}
            value={focus}
            onChange={(event) => setFocus(event.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" isBusy={isPending}>
            {plan ? "Build it again" : "Build my plan"}
          </Button>
          <Progress isActive={isPending}>Building a plan from your insights.</Progress>
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      </form>

      {plan && (
        <>
          {state.isPlanStale && <Notice>Your insights changed after this plan was written. Build it again to update it.</Notice>}
          <p className="my-8 max-w-3xl text-lg">{plan.summary}</p>
          <ol className="divide-y divide-line border-y border-line">
            {plan.goals.map((goal) => (
              <GoalItem key={goal.title} goal={goal} />
            ))}
          </ol>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {plan.stopDoing.length > 0 && (
              <div>
                <h2 className="mb-2 text-xl font-semibold">Stop doing</h2>
                <ul className="list-disc space-y-1 pl-5">
                  {plan.stopDoing.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {plan.parked.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold">Parked for now</h2>
                <p className="mb-2 text-muted">Good ideas that don&apos;t fit your weekly hours.</p>
                <ul className="list-disc space-y-1 pl-5">
                  {plan.parked.map((goal) => (
                    <li key={goal.title}>
                      {goal.title} ({goal.weeklyHours}h a week, {goal.quarter})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="mt-10">
            <ButtonLink href="/story">Write your story</ButtonLink>
          </div>
        </>
      )}
    </>
  );
}

function GoalItem({ goal }: { goal: Goal }) {
  const { analysis } = useYear().state;
  const sources = analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];
  const details = [
    { term: "First step", detail: goal.firstStep },
    { term: "You'll know it's working when", detail: goal.measure },
    { term: "What could get in the way", detail: goal.risk },
    { term: "Comes from", detail: sources.map((insight) => insight.title.replace(/\.$/, "")).join("; ") || "No single insight" },
  ];

  return (
    <li className="py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{goal.title}</h2>
        <p className="text-sm text-muted tabular-nums">
          {goal.quarter}, {goal.weeklyHours}h a week
        </p>
      </div>
      <p className="mt-1 max-w-3xl">{goal.why}</p>
      <dl className="mt-4 grid gap-x-10 gap-y-4 text-sm sm:grid-cols-2">
        {details.map(({ term, detail }) => (
          <div key={term}>
            <dt className="text-muted">{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
