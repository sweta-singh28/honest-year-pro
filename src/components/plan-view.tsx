"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { overBudget } from "@/lib/plan";
import { LIMITS, type Plan } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { YearOrbit } from "./art";
import { CenteredMessage } from "./centered-message";
import { PlanBoard } from "./plan-board";
import { PlanCalendarButton } from "./plan-calendar-button";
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
  const title = `A realistic ${nextYear}`;

  if (!analysis) {
    return (
      <CenteredMessage title={title} text="Your plan is built from your insights, so find those first.">
        <ButtonLink href="/insights">Find insights</ButtonLink>
      </CenteredMessage>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await send({ profile, entries: selected, insights: analysis.insights, hoursPerWeek, focus });
    if (result) dispatch({ type: "planned", plan: result });
  };

  return (
    <>
      <PageHeader title={title} actions={plan && <PlanCalendarButton key={plan.id} plan={plan} year={nextYear} />} />

      <section className="hero grid items-end gap-x-12 gap-y-6 p-5 sm:p-8 lg:grid-cols-2">
        <div className="flex h-full flex-col justify-end">
          {!plan && <YearOrbit className="mb-auto -ml-3 size-40 max-lg:hidden" />}
          <p
            className={`font-medium tracking-tight text-balance ${plan ? "text-xl leading-snug sm:text-3xl sm:leading-tight" : "text-3xl leading-tight sm:text-5xl"}`}
          >
            {plan?.summary ?? `What do you want from ${nextYear}?`}
          </p>
        </div>
        <form onSubmit={submit} className="composer p-3">
          <textarea
            aria-label={`What you want from ${nextYear} (optional)`}
            placeholder="More time with family, finish the portfolio, run a 10K"
            rows={3}
            maxLength={LIMITS.question}
            value={focus}
            onChange={(event) => setFocus(event.target.value)}
            className="block w-full resize-y bg-transparent px-3 py-2 text-lg outline-none placeholder:text-muted"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 pl-3 text-sm font-medium">
              <input
                type="number"
                min={1}
                max={60}
                required
                className="field min-h-10 w-18"
                value={Number.isNaN(hoursPerWeek) ? "" : hoursPerWeek}
                onChange={(event) => setHoursPerWeek(event.target.valueAsNumber)}
              />
              spare hours a week
            </label>
            <Button type="submit" isBusy={isPending}>
              {plan ? "Build it again" : "Build my plan"}
            </Button>
          </div>
          <div className="px-3">
            {plan && <p className="mt-2 text-sm text-muted">Building again replaces the plan below.</p>}
            <Progress isActive={isPending}>Building a plan from your insights.</Progress>
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        </form>
      </section>

      {plan && (
        <>
          {state.isPlanStale && (
            <div className="mt-4">
              <Notice>Your insights changed. Build it again to update this plan.</Notice>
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
      <h2 ref={goalsHeading} tabIndex={-1} className="mt-8 text-2xl font-medium outline-none">
        Goals
      </h2>
      <PlanFit plan={plan} />
      {plan.goals.length > 0 && <PlanBoard goals={plan.goals} onGoalLeft={focusGoals} />}

      <div className="mt-4 grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
        {plan.stopDoing.length > 0 && (
          <SidePanel title="Stop doing">
            <ul className="list-disc space-y-2 pl-5">
              {plan.stopDoing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </SidePanel>
        )}
        {plan.parked.length > 0 && (
          <SidePanel title="Didn't fit your hours">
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
          </SidePanel>
        )}
      </div>
      <div className="mt-6">
        <ButtonLink href="/story">Write your story</ButtonLink>
      </div>
    </>
  );
}

function SidePanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card sm:p-7">
      <h2 className="mb-3 text-lg font-medium">{title}</h2>
      {children}
    </section>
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
