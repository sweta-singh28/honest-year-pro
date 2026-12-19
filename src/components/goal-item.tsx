"use client";

import { ChevronDown, Pencil, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Goal, GoalDraft } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { insightLink } from "./insight-kinds";
import { PlanGoalForm } from "./plan-goal-form";
import { QUARTER_STYLES } from "./quarters";
import { Button } from "./ui";

interface GoalItemProps {
  goal: Goal;
  /** Runs after the goal is removed or moved to another quarter. */
  onLeave: () => void;
}

export function GoalItem({ goal, onLeave }: GoalItemProps) {
  const { dispatch } = useYear();
  // "closed" means the form was just open, so the Edit button takes the focus back.
  const [form, setForm] = useState<"untouched" | "open" | "closed">("untouched");

  const save = (draft: GoalDraft) => {
    dispatch({ type: "goalEdited", id: goal.id, draft });
    setForm("closed");
    if (draft.quarter !== goal.quarter) onLeave();
  };
  const remove = () => {
    dispatch({ type: "goalRemoved", id: goal.id });
    onLeave();
  };

  if (form === "open") {
    return (
      <li className="card">
        <PlanGoalForm goal={goal} onSave={save} onCancel={() => setForm("closed")} />
      </li>
    );
  }

  const { months, soft } = QUARTER_STYLES[goal.quarter];
  return (
    <li className="card grid gap-x-6 gap-y-4 sm:grid-cols-[7.5rem_minmax(0,1fr)] lg:grid-cols-[7.5rem_minmax(0,1fr)_minmax(0,1fr)_auto]">
      <div className={`rounded-xl p-4 max-sm:flex max-sm:items-baseline max-sm:gap-3 ${soft}`}>
        <p className="text-2xl font-medium tracking-tight">{goal.quarter}</p>
        <p className="text-sm">{months}</p>
      </div>
      <div className="self-center">
        <h3 className="text-xl leading-snug font-medium">{goal.title}</h3>
        <p className="text-muted tabular-nums">{goal.weeklyHours}h a week</p>
      </div>
      <FirstStep goal={goal} />
      <div className="flex items-start gap-1 max-lg:col-start-1 sm:max-lg:col-start-2">
        <Button
          variant="quiet"
          autoFocus={form === "closed"}
          aria-label={`Edit ${goal.title}`}
          onClick={() => setForm("open")}
        >
          <Pencil aria-hidden="true" />
          Edit
        </Button>
        <Button variant="quiet" aria-label={`Remove ${goal.title}`} onClick={remove}>
          <X aria-hidden="true" />
          Remove
        </Button>
      </div>
      <WhyThisGoal goal={goal} />
    </li>
  );
}

function FirstStep({ goal }: { goal: Goal }) {
  const { dispatch } = useYear();
  return (
    <label className="flex items-start gap-3 self-center rounded-xl bg-sunken p-4 max-lg:sm:col-start-2">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-accent-strong"
        checked={goal.isFirstStepDone}
        onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
      />
      <span>
        <span className="block text-sm font-medium">First step</span>
        <span className={goal.isFirstStepDone ? "text-muted line-through" : ""}>{goal.firstStep}</span>
      </span>
    </label>
  );
}

function WhyThisGoal({ goal }: { goal: Goal }) {
  const { analysis } = useYear().state;
  const sources = analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];

  return (
    <details className="group -mt-2 text-sm sm:col-start-2 lg:col-end-5">
      <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-1.5 font-medium text-accent-strong hover:underline hover:underline-offset-4">
        Why this goal
        <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
      </summary>
      <p className="mt-1 max-w-3xl text-base">{goal.why}</p>
      <Citations ids={sources.flatMap((insight) => insight.evidenceIds)} />
      <dl className="mt-2 grid gap-4 md:grid-cols-3">
        <div>
          <dt className="text-muted">It&apos;s working when</dt>
          <dd>{goal.measure}</dd>
        </div>
        <div>
          <dt className="text-muted">Could get in the way</dt>
          <dd>{goal.risk}</dd>
        </div>
        <div>
          <dt className="text-muted">Comes from</dt>
          {sources.length === 0 && <dd>No single insight</dd>}
          {sources.map((insight) => (
            <dd key={insight.id}>
              <Link href={insightLink(insight.id)} className="link">
                {insight.title}
              </Link>
            </dd>
          ))}
        </div>
      </dl>
    </details>
  );
}
