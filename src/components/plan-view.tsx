"use client";

import { useRef, useState, type FormEvent, type Ref } from "react";
import { overBudget } from "@/lib/plan";
import { LIMITS, type Plan } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { LeadCard } from "./lead-card";
import { PlanBoard } from "./plan-board";
import { PlanCalendarButton } from "./plan-calendar-button";
import { Button, ButtonLink, ErrorMessage, Notice, Progress } from "./ui";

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
      <LeadCard title={`Plan a realistic ${nextYear}`}>
        <p className="mb-5 text-lg">Your plan is built from your insights, so find those first.</p>
        <ButtonLink href="/insights" variant="bright">
          Find insights
        </ButtonLink>
      </LeadCard>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await send({ profile, entries: selected, insights: analysis.insights, hoursPerWeek, focus });
    if (result) dispatch({ type: "planned", plan: result });
  };

  return (
    <>
      <LeadCard title={plan?.summary ?? `What do you want from ${nextYear}?`}>
        <form onSubmit={submit} className="composer p-3">
          <textarea
            aria-label={`What you want from ${nextYear} (optional)`}
            placeholder="More time with family, finish the portfolio, run a 10K"
            rows={2}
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
      </LeadCard>

      {plan && (
        <>
          {state.isPlanStale && (
            <div className="mt-4">
              <Notice>Your insights changed. Build it again to update this plan.</Notice>
            </div>
          )}
          <PlanDetails key={plan.id} plan={plan} nextYear={nextYear} />
        </>
      )}
    </>
  );
}

function PlanDetails({ plan, nextYear }: { plan: Plan; nextYear: number }) {
  const fit = useRef<HTMLDivElement>(null);

  // Removing or moving a goal takes away the button that was pressed, so focus goes to what changed instead.
  const focusFit = () => fit.current?.focus();

  return (
    <>
      <PlanFit ref={fit} plan={plan} />
      <PlanBoard plan={plan} onGoalLeft={focusFit} />
      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink href="/story">Write your story</ButtonLink>
        <PlanCalendarButton plan={plan} year={nextYear} />
      </div>
    </>
  );
}

/** Checked again after every edit, so the plan never quietly asks for more time than there is. */
function PlanFit({ ref, plan: { goals, hoursPerWeek } }: { ref: Ref<HTMLDivElement>; plan: Plan }) {
  const over = hoursPerWeek === null ? [] : overBudget(goals, hoursPerWeek);

  return (
    <div ref={ref} tabIndex={-1} role="status" className="my-4 outline-none">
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
        <p className="px-1 text-muted">{fitMessage(goals.length, hoursPerWeek)}</p>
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
