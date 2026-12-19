"use client";

import Link from "next/link";
import { useState } from "react";
import type { Goal, GoalDraft } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { insightLink } from "./insight-kinds";
import { ListRow } from "./list-row";
import { PlanGoalForm } from "./plan-goal-form";
import { Button } from "./ui";

interface GoalItemProps {
  goal: Goal;
  /** Runs after the goal is removed or moved to another quarter. */
  onLeave: () => void;
}

/** One goal on one line. The first step, the reasons and the way to change it open underneath. */
export function GoalItem({ goal, onLeave }: GoalItemProps) {
  const { dispatch } = useYear();
  // "closed" means the form was just open, so the Edit button takes the focus back.
  const [form, setForm] = useState<"untouched" | "open" | "closed">("untouched");
  const [isOpen, setIsOpen] = useState(false);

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
    <ListRow
      title={goal.title}
      note={`${goal.quarter}, ${goal.weeklyHours}h a week`}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    >
      {form === "open" ? (
        <PlanGoalForm goal={goal} onSave={save} onCancel={() => setForm("closed")} />
      ) : (
        <>
          <label className="flex w-fit items-start gap-2.5">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-accent-strong"
              checked={goal.isFirstStepDone}
              onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
            />
            <span className={goal.isFirstStepDone ? "text-muted line-through" : ""}>
              <span className="font-medium">First step:</span> {goal.firstStep}
            </span>
          </label>
          <GoalReasons goal={goal} />
          <div className="mt-4 flex gap-2">
            <Button
              variant="secondary"
              autoFocus={form === "closed"}
              aria-label={`Edit ${goal.title}`}
              onClick={() => setForm("open")}
            >
              Edit
            </Button>
            <Button variant="quiet" aria-label={`Remove ${goal.title}`} onClick={remove}>
              Remove
            </Button>
          </div>
        </>
      )}
    </ListRow>
  );
}

function GoalReasons({ goal }: { goal: Goal }) {
  const { analysis } = useYear().state;
  const sources = analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];

  return (
    <div className="max-w-3xl text-sm">
      <p className="mt-3">{goal.why}</p>
      <Citations ids={sources.flatMap((insight) => insight.evidenceIds)} />
      <dl className="mt-2 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="text-muted">It&apos;s working when</dt>
          <dd>{goal.measure}</dd>
        </div>
        <div>
          <dt className="text-muted">Could get in the way</dt>
          <dd>{goal.risk}</dd>
        </div>
        <div className="sm:col-span-2">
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
    </div>
  );
}
