"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, type Answer } from "@/lib/types";
import { useAiEntries } from "@/state/use-ai-entries";
import { useRequest } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import type { Turn } from "@/state/year-state";
import { Citations } from "./citations";
import { Button, ButtonLink, ErrorMessage, PageHeader, Progress, StrengthLabel } from "./ui";

const REMEMBERED_TURNS = 5;
const SUGGESTIONS = [
  "Which months drained me most, and why?",
  "What did I say mattered but rarely make time for?",
  "When was I at my best, and what was different?",
  "What did I quietly stop doing?",
];

export function AskView() {
  const { state, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<Answer>("/api/ask");
  const [question, setQuestion] = useState("");

  const ask = async (text: string) => {
    const answer = await send({
      profile: state.profile,
      entries: selected,
      insights: state.analysis?.insights ?? [],
      question: text,
      history: state.turns
        .slice(-REMEMBERED_TURNS)
        .map((turn) => ({ question: turn.question, answer: turn.answer.answer })),
    });
    if (!answer) return;
    dispatch({ type: "answered", turn: { question: text, answer } });
    setQuestion("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(question.trim());
  };

  return (
    <>
      <PageHeader title="Ask about your year">
        Answers come only from your entries. If they can&apos;t settle the question, you&apos;ll be told so.
      </PageHeader>

      <form onSubmit={submit}>
        <label className="label" htmlFor="question">
          {state.turns.length > 0 ? "Ask a follow-up" : "Your question"}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="question"
            className="field"
            required
            minLength={3}
            maxLength={LIMITS.question}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <Button type="submit" isBusy={isPending}>
            Ask
          </Button>
        </div>
      </form>
      <ul aria-label="Suggested questions" className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {SUGGESTIONS.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              disabled={isPending}
              onClick={() => void ask(suggestion)}
              className="link min-h-9 text-left text-sm disabled:opacity-60"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
      <Progress isActive={isPending}>Looking through your entries.</Progress>
      <ErrorMessage>{error}</ErrorMessage>

      <div className="mt-10 divide-y divide-line border-t border-line" aria-live="polite">
        {state.turns.toReversed().map((turn, index) => (
          <AnswerItem key={state.turns.length - index} turn={turn} />
        ))}
      </div>

      {state.turns.length > 0 && (
        <div className="mt-8">
          <ButtonLink href="/plan" variant="secondary">
            Build a plan
          </ButtonLink>
        </div>
      )}
    </>
  );
}

function AnswerItem({ turn: { question, answer } }: { turn: Turn }) {
  return (
    <article className="max-w-3xl py-8">
      <h2 className="text-muted">{question}</h2>
      <p className="mt-1 text-xl">{answer.answer}</p>
      <p className="mt-3 text-sm text-muted">
        <StrengthLabel strength={answer.strength} />, {answer.strengthReason}
      </p>
      <ul className="mt-5 grid gap-4">
        {answer.points.map((point) => (
          <li key={point.claim} className="border-l border-line pl-4">
            <p>{point.claim}</p>
            <Citations ids={point.evidenceIds} />
          </li>
        ))}
      </ul>
      {answer.unsupported.length > 0 && (
        <div className="mt-4 text-warn">
          <p className="font-medium">Guesses with no entry behind them</p>
          <ul className="list-disc pl-5">
            {answer.unsupported.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
        </div>
      )}
      {answer.missing && (
        <p className="mt-4 text-sm text-muted">
          <span className="font-medium">What&apos;s missing:</span> {answer.missing}
        </p>
      )}
    </article>
  );
}
