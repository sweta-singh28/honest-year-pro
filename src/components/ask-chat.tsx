"use client";

import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, type ToggleEvent } from "react";
import { useAsk } from "@/state/ask-context";
import { useImport } from "@/state/use-import";
import { useYear } from "@/state/year-context";
import { AskAnswer } from "./ask-answer";
import { AskField } from "./ask-field";
import { Question } from "./ask-question";
import { ASK_CHAT_ID } from "./open-ask";
import { OrbitMark } from "./orbit-mark";
import { Button, ErrorMessage, Progress } from "./ui";

const STARTERS = [
  "What drained me most?",
  "When was I at my best?",
  "What did I stop doing?",
  "Where did my money go?",
];

/** The round button on the right of every page, and the chat it opens. Escape or a click outside closes it. */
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
    <>
      <button
        type="button"
        aria-label="Chat about your year"
        popoverTarget={ASK_CHAT_ID}
        className="flex size-13 items-center justify-center rounded-full bg-highlight text-ink shadow-float transition-transform hover:scale-105 max-lg:fixed max-lg:right-4 max-lg:bottom-4 max-lg:z-10 lg:mr-2.5"
      >
        <MessageCircle aria-hidden="true" className="size-6" />
      </button>
      <div
        id={ASK_CHAT_ID}
        popover="auto"
        role="dialog"
        aria-label="Chat about your year"
        onToggle={handleToggle}
        className="fixed inset-auto right-4 bottom-20 m-0 h-[min(34rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card bg-surface text-sm text-ink shadow-float open:flex open:animate-enter lg:top-1/2 lg:right-18 lg:bottom-auto lg:-translate-y-1/2"
      >
        <header className="flex items-center gap-2.5 p-3 pb-2 pl-4">
          <OrbitMark className="size-6" />
          <h2 className="text-base font-medium">Chat</h2>
          <button
            type="button"
            aria-label="Close chat"
            popoverTarget={ASK_CHAT_ID}
            popoverTargetAction="hide"
            className="ml-auto flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-tonal hover:text-ink"
          >
            <X aria-hidden="true" className="size-4.5" />
          </button>
        </header>
        {hasYear ? (
          <>
            <div ref={history} aria-live="polite" className="relative grow space-y-4 overflow-y-auto px-4 py-2">
              {turns.map((turn, index) => (
                <AskAnswer key={index} turn={turn} />
              ))}
              {openQuestion && <OpenQuestion question={openQuestion} />}
              {turns.length === 0 && !openQuestion && <Starters />}
            </div>
            <div className="p-3">
              <AskField isSmall label={turns.length > 0 ? "Ask a follow-up" : `Ask about your ${profile.year}`} />
            </div>
          </>
        ) : (
          <NoYear />
        )}
      </div>
    </>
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
    <ul className="flex h-full flex-col items-end justify-end gap-2">
      {STARTERS.map((question) => (
        <li key={question}>
          <button
            type="button"
            onClick={() => void ask(question)}
            className="min-h-9 rounded-2xl rounded-br-md bg-sunken px-3.5 py-2 text-left transition-colors hover:bg-highlight"
          >
            {question}
          </button>
        </li>
      ))}
    </ul>
  );
}

function NoYear() {
  const { loadSample, isReading, error } = useImport();
  return (
    <div className="flex grow flex-col items-start justify-end p-5">
      <p className="text-lg font-medium">Add a year first</p>
      <p className="mt-1 mb-4 text-muted">Answers come only from your own entries.</p>
      <Button onClick={loadSample} isBusy={isReading}>
        Load sample year
      </Button>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
