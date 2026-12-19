"use client";

import { Ban, CirclePause } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { overBudget } from "@/lib/plan";
import { LIMITS, type Plan } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { TONES } from "./kinds";
import { PlanBoard } from "./plan-board";
import { PlanCalendarButton } from "./plan-calendar-button";
import { PlanPanel } from "./plan-panel";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const DEFAULT_HOURS = 4;

export function PlanView() {
  const { state, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<Plan>("/api/plan");
  const { analysis, plan, profile } = state;
  const [hoursPerWeek, setHoursPerWeek] = useState(plan?.hoursPerWeek ?? DEFAULT_HOURS);
  const [focus, setFocus] = useState("");
  const nextYear = profile.year + 1;

  if (!analysis) {
    return (
      <PageHeader title={`Plan for ${nextYear}`} actions={<ButtonLink href="/insights">Find insights</ButtonLink>}>
        Your plan is built from your insights, so you need those first.
      </PageHeader>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await send({ profile, entries: selected, insights: analysis.insights, hoursPerWeek, focus });
    if (result) dispatch({ type: "planned", plan: result });
  };

  return (
    <>
      <PageHeader
        title={`Plan for ${nextYear}`}
        actions={plan && <PlanCalendarButton key={plan.id} plan={plan} year={nextYear} />}
      >
        A few goals that come from this year&apos;s insights and fit the time you really have. Insights you dismissed
        are left out.
      </PageHeader>

      <form onSubmit={submit} className="card mb-4">
        <div className="grid items-end gap-4 md:grid-cols-[10rem_1fr_auto]">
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
          <Button type="submit" isBusy={isPending}>
            {plan ? "Build it again" : "Build my plan"}
          </Button>
        </div>
        {plan && <p className="mt-3 text-sm text-muted">This replaces the plan below, including your changes.</p>}
        <Progress isActive={isPending}>Building a plan from your insights.</Progress>
        <ErrorMessage>{error}</ErrorMessage>
      </form>

      {plan && (
        <>
          {state.isPlanStale && (
            <div className="mb-4">
              <Notice>Your insights changed after this plan was written. Build it again to update it.</Notice>
            </div>
          )}
          <PlanDetails key={plan.id} plan={plan} />
        </>
      )}
    </>
  );
}

function PlanDetails({ plan }: { plan: Plan }) {
  const { dispatch } = useYear();
  const goalsHeading = useRef<HTMLHeadingElement>(null);

  // Removing or moving a goal takes away the button that was pressed, so focus goes to the goals instead.
  const focusGoals = () => goalsHeading.current?.focus();
  const unparkGoal = (id: string) => {
    dispatch({ type: "goalUnparked", id });
    focusGoals();
  };

  return (
    <>
      <p className="rounded-card bg-accent px-5 py-4 text-xl leading-snug sm:px-6 sm:py-5">{plan.summary}</p>
      <h2 ref={goalsHeading} tabIndex={-1} className="mt-8 text-lg font-medium outline-none">
        Goals
      </h2>
      <PlanFit plan={plan} />
      {plan.goals.length > 0 && <PlanBoard plan={plan} onGoalLeft={focusGoals} />}

      <div className="mt-4 grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
        {plan.stopDoing.length > 0 && (
          <PlanPanel title="Stop doing" note="To make room for the goals above" Icon={Ban} tone={TONES.orange}>
            <ul className="list-disc space-y-2 pl-5">
              {plan.stopDoing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </PlanPanel>
        )}
        {plan.parked.length > 0 && (
          <PlanPanel
            title="Parked for now"
            note="Good ideas that didn't fit your weekly hours"
            Icon={CirclePause}
            tone={TONES.grey}
          >
            <ul className="divide-y divide-line">
              {plan.parked.map((goal) => (
                <li key={goal.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p>{goal.title}</p>
                    <p className="text-sm text-muted">
                      {goal.quarter}, {goal.weeklyHours}h a week
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    aria-label={`Move into plan: ${goal.title}`}
                    onClick={() => unparkGoal(goal.id)}
                  >
                    Move into plan
                  </Button>
                </li>
              ))}
            </ul>
          </PlanPanel>
        )}
      </div>
      <div className="mt-8">
        <ButtonLink href="/story">Write your story</ButtonLink>
      </div>
    </>
  );
}

/** Checked again after every edit, so the plan never quietly asks for more time than there is. */
function PlanFit({ plan: { goals, hoursPerWeek } }: { plan: Plan }) {
  const over = hoursPerWeek === null ? [] : overBudget(goals, hoursPerWeek);

  return (
    <div role="status" className="mb-4">
      {over.length > 0 ? (
        <Notice>
          {over.map(({ quarter, hours }) => (
            <p key={quarter}>
              {quarter} now needs {hours} hours a week and you said you have {hoursPerWeek}.
            </p>
          ))}
          <p>Change or remove a goal to make it fit.</p>
        </Notice>
      ) : (
        <p className="text-sm text-muted">{fitMessage(goals.length, hoursPerWeek)}</p>
      )}
    </div>
  );
}

function fitMessage(goalCount: number, hoursPerWeek: number | null): string {
  if (goalCount === 0) return "There are no goals in this plan.";
  if (hoursPerWeek === null)
    return "Your weekly hours weren't saved with this plan. Build it again to check that it fits.";
  return `Every quarter fits the ${hoursPerWeek} ${hoursPerWeek === 1 ? "hour" : "hours"} a week you said you have.`;
}
