"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, type ChallengeResult, type Entry, type Insight } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { Button, ErrorMessage, Progress } from "./ui";

/** The user's reason becomes evidence too. It starts private, because it was said to the assistant only. */
function createNote(text: string, entries: Entry[]): Entry {
  const highest = entries.reduce((max, entry) => Math.max(max, Number(entry.id.slice(1))), 0);
  return {
    id: `N${highest + 1}`,
    date: null,
    kind: "note",
    source: "Your reply",
    text,
    amount: null,
    hours: null,
    visibility: "private",
  };
}

/** Where the user says why an insight is wrong, and has it weighed against the evidence. */
export function InsightCardChallenge({ insight, onDone }: { insight: Insight; onDone: () => void }) {
  const { state, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<ChallengeResult>("/api/challenge");
  const [reason, setReason] = useState("");
  const fieldId = `reason-${insight.id}`;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const note = createNote(reason.trim(), state.entries);
    const result = await send({
      profile: state.profile,
      // Leaves room for the note when the year is already at the limit.
      entries: [...selected.slice(0, LIMITS.entries - 1), note],
      insight,
      noteId: note.id,
    });
    if (!result) return;
    dispatch({ type: "challenged", note, result });
    onDone();
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-xl bg-sunken p-4">
      <label className="label" htmlFor={fieldId}>
        What did it get wrong, or what is it missing?
      </label>
      <textarea
        id={fieldId}
        className="field mb-3"
        rows={3}
        required
        minLength={3}
        maxLength={LIMITS.entryText}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="I chose those late calls. The launch was my idea."
      />
      <Button type="submit" isBusy={isPending}>
        Reconsider this
      </Button>
      <Progress isActive={isPending}>Checking your reason against the evidence.</Progress>
      <ErrorMessage>{error}</ErrorMessage>
    </form>
  );
}
