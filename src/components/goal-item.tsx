"use client";

import { Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Goal, GoalDraft } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { PlanGoalForm } from "./plan-goal-form";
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

  return (
    <li className="card p-4">
      {form === "open" ? (
        <PlanGoalForm goal={goal} onSave={save} onCancel={() => setForm("closed")} />
      ) : (
        <>
          <GoalDetails goal={goal} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              autoFocus={form === "closed"}
              aria-label={`Edit ${goal.title}`}
              onClick={() => setForm("open")}
            >
              Edit
            </Button>
            <Button variant="secondary" aria-label={`Remove ${goal.title}`} onClick={remove}>
              Remove
            </Button>
          </div>
        </>
      )}
    </li>
  );
}

function GoalDetails({ goal }: { goal: Goal }) {
  const { state, dispatch } = useYear();
  const sources = state.analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];

  return (
    <>
      <p className="flex items-center gap-1.5 text-sm text-muted tabular-nums">
        <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
        {goal.weeklyHours}h a week
      </p>
      <h4 className="mt-1 text-lg leading-snug font-medium">{goal.title}</h4>
      <p className="mt-2 text-sm">{goal.why}</p>
      <Citations ids={sources.flatMap((insight) => insight.evidenceIds)} />

      <div className="mt-3 rounded-xl bg-accent-soft p-3 text-sm">
        <p className="font-medium">First step</p>
        <label className="mt-1 flex min-h-9 items-start gap-2.5">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-ink"
            checked={goal.isFirstStepDone}
            onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
          />
          <span className={goal.isFirstStepDone ? "text-muted line-through" : ""}>
            <span className="sr-only">First step done: </span>
            {goal.firstStep}
          </span>
        </label>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-muted">You&apos;ll know it&apos;s working when</dt>
          <dd>{goal.measure}</dd>
        </div>
        <div>
          <dt className="text-muted">What could get in the way</dt>
          <dd>{goal.risk}</dd>
        </div>
        <div>
          <dt className="text-muted">Comes from</dt>
          {sources.length === 0 && <dd>No single insight</dd>}
          {sources.map((insight) => (
            <dd key={insight.id}>
              <Link href={`/insights#${insight.id}`} className="link">
                {insight.title}
              </Link>
            </dd>
          ))}
        </div>
      </dl>
    </>
  );
}
