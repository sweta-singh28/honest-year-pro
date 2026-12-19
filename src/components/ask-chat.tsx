"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ToggleEvent } from "react";
import { useAsk } from "@/state/ask-context";
import { useImport } from "@/state/use-import";
import { useYear } from "@/state/year-context";
import { AskAnswer } from "./ask-answer";
import { AskField } from "./ask-field";
import { Question } from "./ask-question";
import { ASK_CHAT_ID } from "./open-ask";
import { OrbitMark } from "./orbit-mark";
import { Button, Chip, ErrorMessage, Progress } from "./ui";

const STARTERS = [
  "What drained me most?",
  "When was I at my best?",
  "What did I stop doing?",
  "Where did my money go?",
];

/** The chat about the year. It opens over any page, and the browser closes it on Escape or a click outside. */
export function AskChat() {
  const { profile, entries, turns } = useYear().state;
  const { openQuestion } = useAsk();
  const history = useRef<HTMLDivElement>(null);
  const hasYear = entries.length > 0;

  const showLatest = () => {
    const latest = history.current?.lastElementChild;
    if (latest instanceof HTMLElement && history.current) history.current.scrollTop = latest.offsetTop - 16;
  };
  useEffect(showLatest, [turns.length, openQuestion]);

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    if (event.newState !== "open") return;
    event.currentTarget.querySelector("input")?.focus();
    showLatest();
  };

  return (
    <div
      id={ASK_CHAT_ID}
      popover="auto"
      role="dialog"
      aria-label="Ask about your year"
      onToggle={handleToggle}
      className="fixed inset-auto top-19 right-3 m-0 h-[min(42rem,calc(100dvh-6rem))] w-[min(27rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-card bg-surface text-ink shadow-float open:flex open:animate-enter sm:right-6 xl:right-[max(1.5rem,calc(50vw-40rem))]"
    >
      <header className="flex items-center gap-3 border-b border-line p-3 pl-4">
        <OrbitMark />
        <h2 className="text-lg font-medium">Ask your {profile.year}</h2>
        <button
          type="button"
          aria-label="Close chat"
          popoverTarget={ASK_CHAT_ID}
          popoverTargetAction="hide"
          className="ml-auto flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-tonal hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>
      {hasYear ? (
        <>
          <div ref={history} aria-live="polite" className="relative grow space-y-5 overflow-y-auto p-4">
            {turns.map((turn, index) => (
              <AskAnswer key={index} turn={turn} />
            ))}
            {openQuestion && <OpenQuestion question={openQuestion} />}
            {turns.length === 0 && !openQuestion && <Starters />}
          </div>
          <div className="border-t border-line p-3">
            <AskField label={turns.length > 0 ? "Ask a follow-up" : "Type any question"} />
          </div>
        </>
      ) : (
        <NoYear />
      )}
    </div>
  );
}

function OpenQuestion({ question }: { question: string }) {
  const { ask, isPending, error } = useAsk();
  return (
    <div>
      <Question>{question}</Question>
      <Progress isActive={isPending}>Looking through your entries.</Progress>
      <ErrorMessage>{error}</ErrorMessage>
      {error && (
        <div className="mt-3">
          <Button variant="secondary" onClick={() => void ask(question)}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

function Starters() {
  const { ask } = useAsk();
  return (
    <div className="flex h-full flex-col justify-end">
      <p className="mb-3 text-2xl leading-tight font-medium tracking-tight">What do you want to know?</p>
      <ul className="flex flex-wrap gap-2">
        {STARTERS.map((question) => (
          <li key={question}>
            <Chip onClick={() => void ask(question)}>{question}</Chip>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NoYear() {
  const { loadSample, isReading, error } = useImport();
  return (
    <div className="flex grow flex-col items-start justify-end p-5">
      <p className="text-2xl leading-tight font-medium tracking-tight">Add a year first</p>
      <p className="mt-1 mb-4 text-muted">Answers come only from your own entries.</p>
      <Button onClick={loadSample} isBusy={isReading}>
        Load sample year
      </Button>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
