"use client";

import { useState, type FormEvent } from "react";
import { QUARTERS, type Goal, type GoalDraft, type Quarter } from "@/lib/types";
import { Button } from "./ui";

const MAX_TEXT = 300;
/** The browser's own "required" check accepts spaces, which would save a blank goal. */
const HAS_TEXT = { pattern: ".*\\S.*", title: "Write at least one word" };

interface PlanGoalFormProps {
  goal: Goal;
  onSave: (draft: GoalDraft) => void;
  onCancel: () => void;
}

export function PlanGoalForm({ goal, onSave, onCancel }: PlanGoalFormProps) {
  const [draft, setDraft] = useState<GoalDraft>({
    title: goal.title,
    firstStep: goal.firstStep,
    weeklyHours: goal.weeklyHours,
    quarter: goal.quarter,
  });
  const update = (change: Partial<GoalDraft>) => setDraft({ ...draft, ...change });
  const fieldId = (name: keyof GoalDraft) => `${goal.id}-${name}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave({ ...draft, title: draft.title.trim(), firstStep: draft.firstStep.trim() });
  };

  return (
    <form onSubmit={submit} aria-label={`Edit ${goal.title}`} className="grid grid-cols-2 gap-x-3 gap-y-4">
      <div className="col-span-2">
        <label className="label" htmlFor={fieldId("title")}>
          Goal
        </label>
        <input
          {...HAS_TEXT}
          id={fieldId("title")}
          className="field"
          autoFocus
          required
          maxLength={MAX_TEXT}
          value={draft.title}
          onChange={(event) => update({ title: event.target.value })}
        />
      </div>
      <div className="col-span-2">
        <label className="label" htmlFor={fieldId("firstStep")}>
          First step
        </label>
        <input
          {...HAS_TEXT}
          id={fieldId("firstStep")}
          className="field"
          required
          maxLength={MAX_TEXT}
          value={draft.firstStep}
          onChange={(event) => update({ firstStep: event.target.value })}
        />
      </div>
      <div>
        <label className="label" htmlFor={fieldId("weeklyHours")}>
          Hours a week
        </label>
        <input
          id={fieldId("weeklyHours")}
          type="number"
          min={0}
          max={60}
          step="any"
          required
          className="field"
          value={Number.isNaN(draft.weeklyHours) ? "" : draft.weeklyHours}
          onChange={(event) => update({ weeklyHours: event.target.valueAsNumber })}
        />
      </div>
      <div>
        <label className="label" htmlFor={fieldId("quarter")}>
          Quarter
        </label>
        <select
          id={fieldId("quarter")}
          className="field"
          value={draft.quarter}
          onChange={(event) => update({ quarter: event.target.value as Quarter })}
        >
          {QUARTERS.map((quarter) => (
            <option key={quarter} value={quarter}>
              {quarter}
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-2 flex flex-wrap gap-2">
        <Button type="submit">Save changes</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
