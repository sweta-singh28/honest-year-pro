"use client";

import { ArrowUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { LIMITS } from "@/lib/types";
import { useAsk } from "@/state/ask-context";

interface AskFieldProps {
  label: string;
  /** The large box with the coloured edge, for the Ask page. */
  isLarge?: boolean;
  /** Runs as soon as a question is sent, before it is answered. */
  onAsk?: () => void;
}

/** The one place to type a question. It leads the Ask page and sits at the top of the Overview. */
export function AskField({ label, isLarge = false, onAsk }: AskFieldProps) {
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
      className={`flex items-center gap-2 focus-within:outline-2 focus-within:outline-offset-2 ${
        isLarge ? "composer p-2 pl-6" : "rounded-full bg-surface p-1.5 pl-5 shadow-card"
      }`}
    >
      <input
        aria-label={label}
        placeholder={label}
        required
        minLength={3}
        maxLength={LIMITS.question}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        className={`w-full min-w-0 bg-transparent outline-none placeholder:text-muted ${isLarge ? "min-h-14 text-lg sm:text-xl" : "min-h-10"}`}
      />
      <button
        type="submit"
        aria-label="Ask"
        disabled={isPending}
        className={`flex shrink-0 items-center justify-center rounded-full bg-ink text-surface transition-transform hover:scale-105 disabled:opacity-60 ${
          isLarge ? "size-13" : "size-10"
        }`}
      >
        <ArrowUp aria-hidden="true" className="size-5" strokeWidth={2} />
      </button>
    </form>
  );
}
