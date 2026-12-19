"use client";

import { ArrowUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { LIMITS } from "@/lib/types";
import { useAsk } from "@/state/ask-context";

interface AskFieldProps {
  label: string;
  /** For the chat, where the text is smaller. */
  isSmall?: boolean;
  /** Runs as soon as a question is sent, before it is answered. */
  onAsk?: () => void;
}

/** The one place to type a question. It ends the chat and sits at the top of the Overview. */
export function AskField({ label, isSmall = false, onAsk }: AskFieldProps) {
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
      className={`composer flex items-center gap-2 rounded-full p-1 pl-5 focus-within:outline-2 ${
        isSmall ? "bg-sunken text-sm" : "focus-within:outline-offset-2"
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
        className="min-h-10 w-full min-w-0 bg-transparent outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        aria-label="Ask"
        disabled={isPending}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-surface transition-colors hover:bg-ink/85 disabled:opacity-60"
      >
        <ArrowUp aria-hidden="true" className="size-5" strokeWidth={2} />
      </button>
    </form>
  );
}
