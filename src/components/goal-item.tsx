"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Goal, GoalDraft } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { insightLink } from "./insight-kinds";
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
    <li className="py-4 last:pb-0">
      {form === "open" ? (
        <PlanGoalForm goal={goal} onSave={save} onCancel={() => setForm("closed")} />
      ) : (
        <>
          <GoalDetails goal={goal} />
          <div className="mt-2 flex flex-wrap gap-2">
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
      <h4 className="text-lg leading-snug font-medium">{goal.title}</h4>
      <p className="mt-0.5 text-sm text-muted tabular-nums">{goal.weeklyHours}h a week</p>
      <label className="mt-3 flex items-start gap-2.5 rounded-xl bg-accent-soft p-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 accent-accent-strong"
          checked={goal.isFirstStepDone}
          onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
        />
        <span>
          <span className="block font-medium">First step</span>
          <span className={goal.isFirstStepDone ? "text-muted line-through" : ""}>{goal.firstStep}</span>
        </span>
      </label>

      <details className="group mt-2 text-sm">
        <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 font-medium text-accent-strong hover:underline hover:underline-offset-4">
          Why this goal
          <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
        </summary>
        <p className="mt-1">{goal.why}</p>
        <Citations ids={sources.flatMap((insight) => insight.evidenceIds)} />
        <dl className="mt-2 space-y-2.5">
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
    </>
  );
}
