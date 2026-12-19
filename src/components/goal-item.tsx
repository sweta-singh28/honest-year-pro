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

/** One goal in two lines: what it is, and the first thing to do. The rest opens underneath. */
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

  if (form === "open") {
    return (
      <li className="py-5">
        <PlanGoalForm goal={goal} onSave={save} onCancel={() => setForm("closed")} />
      </li>
    );
  }

  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <span className="flex h-8 w-12 shrink-0 items-center justify-center rounded-full bg-highlight text-sm font-medium">
        {goal.quarter}
      </span>
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h3 className="text-lg leading-snug font-medium">{goal.title}</h3>
          <p className="text-sm text-muted tabular-nums">{goal.weeklyHours}h a week</p>
        </div>
        <label className="mt-2 flex items-start gap-2.5 text-muted">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-accent-strong"
            checked={goal.isFirstStepDone}
            onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
          />
          <span className={goal.isFirstStepDone ? "line-through" : ""}>
            <span className="sr-only">First step: </span>
            {goal.firstStep}
          </span>
        </label>
        <details open={isOpen} onToggle={(event) => setIsOpen(event.currentTarget.open)} className="group mt-1">
          <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-accent-strong hover:underline hover:underline-offset-4">
            Why, or change it
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
          </summary>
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
        </details>
      </div>
    </li>
  );
}

function GoalReasons({ goal }: { goal: Goal }) {
  const { analysis } = useYear().state;
  const sources = analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];

  return (
    <div className="max-w-3xl text-sm">
      <p className="mt-1">{goal.why}</p>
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
