"use client";

import { useState, type FormEvent } from "react";
import { LIMITS } from "@/lib/types";
import { useAsk } from "@/state/ask-context";
import { Button } from "./ui";

interface AskFieldProps {
  label: string;
  /** Runs as soon as a question is sent, before it is answered. */
  onAsk?: () => void;
}

/** The one place to type a question. It sits in the top bar on every page and leads the Ask page. */
export function AskField({ label, onAsk }: AskFieldProps) {
  const { ask, isPending } = useAsk();
  const [question, setQuestion] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(question.trim());
    setQuestion("");
    onAsk?.();
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className="flex items-center gap-2 rounded-4xl border border-control/60 bg-surface p-1 pl-6 transition-shadow focus-within:border-ink hover:shadow-md"
    >
      <input
        aria-label={label}
        placeholder={label}
        required
        minLength={3}
        maxLength={LIMITS.question}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        className="min-h-11 w-full min-w-0 bg-transparent outline-none placeholder:text-muted"
      />
      <Button type="submit" isBusy={isPending}>
        Ask
      </Button>
    </form>
  );
}
