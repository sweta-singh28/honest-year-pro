"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, type ChallengeResult, type Entry, type Insight } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { Button, ErrorMessage, Progress, StrengthLabel } from "./ui";

const VERDICTS: Record<ChallengeResult["verdict"], string> = {
  upheld: "Kept as it was",
  revised: "Revised",
  withdrawn: "Withdrawn",
};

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

export function InsightItem({ insight }: { insight: Insight }) {
  const { state, dispatch } = useYear();
  const [isChallenging, setIsChallenging] = useState(false);
  const reply = state.challengeReplies[insight.id];
  const isDismissed = insight.status === "dismissed";

  const setStatus = (status: Insight["status"]) => dispatch({ type: "insightStatusChanged", id: insight.id, status });

  return (
    <article className="card">
      <h3 className={`max-w-3xl text-2xl leading-snug ${isDismissed ? "text-muted line-through" : ""}`}>
        {insight.title}
      </h3>

      {!isDismissed && (
        <>
          <p className="mt-3 max-w-3xl">{insight.explanation}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
            <span className="text-ink">
              <StrengthLabel strength={insight.strength} />
            </span>
            {insight.strengthReason}
            {insight.status === "revised" && ". Revised with you"}
          </p>
          <Citations ids={insight.evidenceIds}>
            <p className="mt-3 text-sm">
              <span className="font-medium">What would change this:</span> {insight.wouldChange}
            </p>
          </Citations>
        </>
      )}

      <div aria-live="polite">
        {reply && (
          <p className="mt-4 max-w-3xl rounded-2xl bg-accent-soft px-5 py-4">
            <span className="font-medium">{VERDICTS[reply.verdict]}.</span> {reply.reply}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {isDismissed ? (
          <Button variant="secondary" onClick={() => setStatus("active")}>
            Use this insight again
          </Button>
        ) : (
          <>
            <Button variant="secondary" aria-expanded={isChallenging} onClick={() => setIsChallenging(!isChallenging)}>
              I disagree
            </Button>
            <Button variant="secondary" onClick={() => setStatus("dismissed")}>
              Don&apos;t use this
            </Button>
          </>
        )}
      </div>
      {isChallenging && !isDismissed && <ChallengeForm insight={insight} onDone={() => setIsChallenging(false)} />}
    </article>
  );
}

function ChallengeForm({ insight, onDone }: { insight: Insight; onDone: () => void }) {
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
    <form onSubmit={submit} className="mt-5 max-w-3xl">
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
