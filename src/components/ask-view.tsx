"use client";

import { useAsk } from "@/state/ask-context";
import { useYear } from "@/state/year-context";
import { AskAnswer } from "./ask-answer";
import { AskExchange } from "./ask-exchange";
import { AskField } from "./ask-field";
import { AskStarters } from "./ask-starters";
import { Accent, Button, ButtonLink, ErrorMessage, Progress } from "./ui";

export function AskView() {
  const { turns, profile } = useYear().state;
  const { ask, openQuestion, isPending, error } = useAsk();
  const hasStarted = turns.length > 0 || openQuestion !== null;

  return (
    <>
      <section className={`text-center ${hasStarted ? "pb-4" : "pt-6 pb-8 sm:pt-16"}`}>
        <h1
          className={`leading-none font-medium tracking-tighter ${hasStarted ? "text-4xl sm:text-5xl" : "text-5xl sm:text-7xl"}`}
        >
          Ask {profile.year} <Accent>anything</Accent>
        </h1>
        {!hasStarted && (
          <p className="mt-5 text-lg text-ink/80 sm:text-xl">
            No evidence, no answer. You&apos;ll be told when it&apos;s thin.
          </p>
        )}
        <div className="mx-auto mt-8 max-w-3xl text-left">
          <AskField isLarge label={hasStarted ? "Ask a follow-up" : `Ask anything about ${profile.year}`} />
        </div>
      </section>
      <div className="mx-auto max-w-5xl">
        <AskStarters isCompact={hasStarted} />
      </div>

      <div className="mx-auto mt-8 max-w-3xl space-y-10" aria-live="polite">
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
        <div className="mt-8 text-center">
          <ButtonLink href="/plan">Build a plan</ButtonLink>
        </div>
      )}
    </>
  );
}
