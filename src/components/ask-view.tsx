"use client";

import { useAsk } from "@/state/ask-context";
import { useYear } from "@/state/year-context";
import type { Turn } from "@/state/year-state";
import { AskField } from "./ask-field";
import { Citations } from "./citations";
import { Button, ButtonLink, Chip, ErrorMessage, Progress, StrengthLabel } from "./ui";

const SUGGESTIONS = [
  "Which months drained me most, and why?",
  "What did I say mattered but rarely make time for?",
  "When was I at my best, and what was different?",
  "What did I quietly stop doing?",
];

export function AskView() {
  const { turns, profile } = useYear().state;
  const { ask, openQuestion, isPending, error } = useAsk();
  const hasAnswers = turns.length > 0;

  return (
    <div className="mx-auto max-w-4xl">
      <header className={`text-center ${hasAnswers ? "pt-2" : "pt-6 sm:pt-20"}`}>
        <h1 className="text-4xl tracking-tight sm:text-5xl sm:leading-tight">
          What do you want to know about {profile.year}?
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">
          Answers come only from your entries. If they can&apos;t settle the question, you&apos;ll be told so.
        </p>
      </header>
      <div className="mt-8">
        <AskField label={hasAnswers ? "Ask a follow-up" : "Your question"} />
      </div>
      <ul aria-label="Suggested questions" className="mt-5 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <li key={suggestion}>
            <Chip disabled={isPending} onClick={() => void ask(suggestion)}>
              {suggestion}
            </Chip>
          </li>
        ))}
      </ul>

      <div className="mt-10 space-y-4" aria-live="polite">
        {openQuestion && (
          <div className="card">
            <h2 className="text-2xl">{openQuestion}</h2>
            <Progress isActive={isPending}>Looking through your entries.</Progress>
            <ErrorMessage>{error}</ErrorMessage>
            {error && (
              <div className="mt-4">
                <Button onClick={() => void ask(openQuestion)}>Try again</Button>
              </div>
            )}
          </div>
        )}
        {turns.toReversed().map((turn, index) => (
          <AnswerItem key={turns.length - index} turn={turn} />
        ))}
      </div>

      {hasAnswers && (
        <div className="mt-8 text-center">
          <ButtonLink href="/plan">Build a plan</ButtonLink>
        </div>
      )}
    </div>
  );
}

function AnswerItem({ turn: { question, answer } }: { turn: Turn }) {
  return (
    <article className="card">
      <h2 className="w-fit rounded-3xl rounded-bl-md bg-accent-soft px-5 py-3 font-medium">{question}</h2>
      <p className="mt-6 text-2xl leading-snug">{answer.answer}</p>
      <p className="mt-4 flex flex-wrap items-center gap-x-3 text-sm text-muted">
        <span className="text-ink">
          <StrengthLabel strength={answer.strength} />
        </span>
        {answer.strengthReason}
      </p>
      <ul className="mt-6 grid gap-3">
        {answer.points.map((point) => (
          <li key={point.claim} className="rounded-2xl border border-line px-5 py-4">
            <p>{point.claim}</p>
            <Citations ids={point.evidenceIds} />
          </li>
        ))}
      </ul>
      {answer.unsupported.length > 0 && (
        <div className="mt-5 text-warn">
          <p className="font-medium">Guesses with no entry behind them</p>
          <ul className="list-disc pl-5">
            {answer.unsupported.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
        </div>
      )}
      {answer.missing && (
        <p className="mt-5 text-sm text-muted">
          <span className="font-medium text-ink">What&apos;s missing:</span> {answer.missing}
        </p>
      )}
    </article>
  );
}
