"use client";

import { useRef, useState, type FormEvent } from "react";
import { planToIcs } from "@/lib/calendar";
import { downloadText } from "@/lib/download";
import { overBudget } from "@/lib/plan";
import { LIMITS, type Plan } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { GoalItem } from "./goal-item";
import { Button, ButtonLink, ErrorMessage, Notice, PageHeader, Progress } from "./ui";

const DEFAULT_HOURS = 4;

export function PlanView() {
  const { state, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<Plan>("/api/plan");
  const { analysis, plan, profile } = state;
  const [hoursPerWeek, setHoursPerWeek] = useState(plan?.hoursPerWeek ?? DEFAULT_HOURS);
  const [focus, setFocus] = useState("");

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

      <form onSubmit={submit} className="card mb-4 grid gap-4 sm:grid-cols-[12rem_1fr]">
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
          {plan && <p className="mt-2 text-sm text-muted">This replaces the plan below, including your changes.</p>}
          <Progress isActive={isPending}>Building a plan from your insights.</Progress>
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      </form>

      {plan && (
        <>
          {state.isPlanStale && (
            <Notice>Your insights changed after this plan was written. Build it again to update it.</Notice>
          )}
          <PlanDetails key={plan.id} plan={plan} year={profile.year + 1} />
        </>
      )}
    </>
  );
}

function PlanDetails({ plan, year }: { plan: Plan; year: number }) {
  const { dispatch } = useYear();
  const goalsHeading = useRef<HTMLHeadingElement>(null);
  const [calendarStatus, setCalendarStatus] = useState("");

  // Both of these take away the button that was pressed, so focus moves to the list that changed.
  const removeGoal = (id: string) => {
    dispatch({ type: "goalRemoved", id });
    goalsHeading.current?.focus();
  };
  const unparkGoal = (id: string) => {
    dispatch({ type: "goalUnparked", id });
    goalsHeading.current?.focus();
  };

  const addToCalendar = () => {
    downloadText(`plan-${year}.ics`, planToIcs(plan, year, new Date()), "text/calendar");
    setCalendarStatus("Calendar file downloaded. Open it to add your first steps and check-ins.");
  };

  return (
    <>
      <p className="my-12 max-w-4xl text-2xl leading-snug sm:text-3xl sm:leading-snug">{plan.summary}</p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 ref={goalsHeading} tabIndex={-1} className="text-2xl">
          Goals
        </h2>
        <Button variant="secondary" onClick={addToCalendar} disabled={plan.goals.length === 0}>
          Add to calendar
        </Button>
      </div>
      <p role="status" className="text-sm text-muted">
        {calendarStatus}
      </p>
      <PlanFit plan={plan} />
      {plan.goals.length > 0 && (
        <ol className="space-y-4">
          {plan.goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} onRemove={() => removeGoal(goal.id)} />
          ))}
        </ol>
      )}

      <div className="mt-4 grid gap-4 md:auto-cols-fr md:grid-flow-col">
        {plan.stopDoing.length > 0 && (
          <section className="rounded-card bg-ink p-6 text-surface sm:p-8">
            <h2 className="mb-4 text-2xl">Stop doing</h2>
            <ul className="list-disc space-y-3 pl-5">
              {plan.stopDoing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
        {plan.parked.length > 0 && (
          <section className="card">
            <h2 className="text-2xl">Parked for now</h2>
            <p className="mb-2 text-muted">Good ideas that didn&apos;t fit your weekly hours.</p>
            <ul className="divide-y divide-line">
              {plan.parked.map((goal) => (
                <li key={goal.id} className="flex items-center justify-between gap-4 py-3">
                  <span>
                    {goal.title} ({goal.weeklyHours}h a week, {goal.quarter})
                  </span>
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
          </section>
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
    <div role="status" className="mt-2 mb-6">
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
        <p className="text-muted">{fitMessage(goals.length, hoursPerWeek)}</p>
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
