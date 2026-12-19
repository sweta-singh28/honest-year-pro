"use client";

import { ArrowUpRight } from "lucide-react";
import { useAsk } from "@/state/ask-context";

const STARTERS = [
  "Which months drained me most, and why?",
  "What did I say mattered but rarely make time for?",
  "When was I at my best, and what was different?",
  "What did I quietly stop doing?",
];

/** Questions to start from. They stay beside the box, so the next one is always one click away. */
export function AskStarters() {
  const { ask, isPending } = useAsk();

  return (
    <section className="card flex flex-col">
      <h2 className="mb-3 text-lg font-medium">Try one of these</h2>
      <ul className="grid grow gap-2">
        {STARTERS.map((question) => (
          <li key={question}>
            <button
              type="button"
              disabled={isPending}
              onClick={() => void ask(question)}
              className="flex h-full min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-sunken px-4 py-2.5 text-left leading-snug transition-colors hover:bg-highlight disabled:cursor-not-allowed disabled:opacity-60"
            >
              {question}
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
