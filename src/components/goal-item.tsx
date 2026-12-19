"use client";

import { useRef, useState, type FormEvent } from "react";
import { QUARTERS, type Goal, type GoalDraft, type Quarter } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Button } from "./ui";

const MAX_TEXT = 300;
/** The browser's own "required" check accepts spaces, which would save a blank goal. */
const HAS_TEXT = { pattern: ".*\\S.*", title: "Write at least one word" };

export function GoalItem({ goal, onRemove }: { goal: Goal; onRemove: () => void }) {
  const { state, dispatch } = useYear();
  const [isEditing, setIsEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const sources = state.analysis?.insights.filter((insight) => goal.insightIds.includes(insight.id)) ?? [];
  const details = [
    { term: "First step", detail: goal.firstStep },
    { term: "You'll know it's working when", detail: goal.measure },
    { term: "What could get in the way", detail: goal.risk },
    {
      term: "Comes from",
      detail: sources.map((insight) => insight.title.replace(/\.$/, "")).join("; ") || "No single insight",
    },
  ];

  const closeForm = () => {
    setIsEditing(false);
    editButton.current?.focus();
  };
  const save = (draft: GoalDraft) => {
    dispatch({ type: "goalEdited", id: goal.id, draft });
    closeForm();
  };

  return (
    <li className="card grid gap-6 sm:grid-cols-[8.5rem_1fr] sm:gap-8">
      <p className="flex h-fit flex-col rounded-3xl bg-accent px-5 py-4 whitespace-nowrap tabular-nums max-sm:w-fit">
        <span className="text-4xl tracking-tight">{goal.quarter}</span>
        <span className="text-sm">{goal.weeklyHours}h a week</span>
      </p>
      <div>
        <h3 className="text-2xl leading-snug">{goal.title}</h3>
        <p className="mt-2 max-w-3xl">{goal.why}</p>
        <dl className="mt-5 grid gap-x-10 gap-y-4 text-sm sm:grid-cols-2">
          {details.map(({ term, detail }) => (
            <div key={term}>
              <dt className="text-muted">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <label className="mr-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-5 accent-ink"
              checked={goal.isFirstStepDone}
              onChange={(event) => dispatch({ type: "firstStepTicked", id: goal.id, isDone: event.target.checked })}
            />
            <span>
              First step done<span className="sr-only">: {goal.title}</span>
            </span>
          </label>
          <Button
            ref={editButton}
            variant="secondary"
            aria-expanded={isEditing}
            aria-label={`Edit ${goal.title}`}
            onClick={() => setIsEditing(!isEditing)}
          >
            Edit
          </Button>
          <Button variant="secondary" aria-label={`Remove ${goal.title}`} onClick={onRemove}>
            Remove
          </Button>
        </div>
        {isEditing && <GoalForm goal={goal} onSave={save} onCancel={closeForm} />}
      </div>
    </li>
  );
}

interface GoalFormProps {
  goal: Goal;
  onSave: (draft: GoalDraft) => void;
  onCancel: () => void;
}

function GoalForm({ goal, onSave, onCancel }: GoalFormProps) {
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
    <form onSubmit={submit} aria-label={`Edit ${goal.title}`} className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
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
      <div className="sm:col-span-2">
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
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit">Save changes</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
