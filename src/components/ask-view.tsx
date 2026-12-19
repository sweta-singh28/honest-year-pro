"use client";

import { useAsk } from "@/state/ask-context";
import { useYear } from "@/state/year-context";
import { AskAnswer } from "./ask-answer";
import { AskExchange } from "./ask-exchange";
import { AskField } from "./ask-field";
import { AskStarters } from "./ask-starters";
import { Button, ButtonLink, ErrorMessage, Progress } from "./ui";

export function AskView() {
  const { turns, profile } = useYear().state;
  const { ask, openQuestion, isPending, error } = useAsk();
  const hasStarted = turns.length > 0 || openQuestion !== null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className={`hero flex flex-col justify-end p-5 sm:p-8 ${hasStarted ? "" : "sm:min-h-96"}`}>
        <h1 className="text-3xl leading-tight font-medium sm:text-5xl">Ask {profile.year} anything</h1>
        <p className="mt-2 mb-5 text-lg">Answers come only from your entries, with the proof.</p>
        <AskField isLarge label={hasStarted ? "Ask a follow-up" : `Ask anything about ${profile.year}`} />
      </section>
      <AskStarters />

      <div className="space-y-4 lg:col-span-2" aria-live="polite">
        {openQuestion && (
          <AskExchange question={openQuestion}>
            <Progress isActive={isPending}>Looking through your entries.</Progress>
            <ErrorMessage>{error}</ErrorMessage>
            {error && (
              <div className="mt-4">
                <Button onClick={() => void ask(openQuestion)}>Try again</Button>
              </div>
            )}
          </AskExchange>
        )}
        {turns.toReversed().map((turn, index) => (
          <AskAnswer key={turns.length - index} turn={turn} />
        ))}
      </div>

      {turns.length > 0 && (
        <div>
          <ButtonLink href="/plan">Build a plan</ButtonLink>
        </div>
      )}
    </div>
  );
}
