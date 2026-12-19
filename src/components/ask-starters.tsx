"use client";

import { BatteryLow, CirclePause, Scale, TrendingUp, type LucideIcon } from "lucide-react";
import { useAsk } from "@/state/ask-context";
import { IconTile } from "./icon-tile";
import { TONES, type Tone } from "./kinds";
import { Chip } from "./ui";

const STARTERS: { question: string; Icon: LucideIcon; tone: Tone }[] = [
  { question: "Which months drained me most, and why?", Icon: BatteryLow, tone: TONES.pink },
  { question: "What did I say mattered but rarely make time for?", Icon: Scale, tone: TONES.blue },
  { question: "When was I at my best, and what was different?", Icon: TrendingUp, tone: TONES.green },
  { question: "What did I quietly stop doing?", Icon: CirclePause, tone: TONES.purple },
];

/** Cards while the page is empty, then a row of chips that leaves room for the answers. */
export function AskStarters({ isCompact }: { isCompact: boolean }) {
  const { ask, isPending } = useAsk();

  if (isCompact) {
    return (
      <ul
        aria-label="Suggested questions"
        className="mt-2 flex flex-wrap justify-center gap-2 [&_button]:bg-surface/80"
      >
        {STARTERS.map(({ question }) => (
          <li key={question}>
            <Chip disabled={isPending} onClick={() => void ask(question)}>
              {question}
            </Chip>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul aria-label="Suggested questions" className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STARTERS.map(({ question, Icon, tone }) => (
        <li key={question}>
          <button
            type="button"
            disabled={isPending}
            onClick={() => void ask(question)}
            className="card flex h-full w-full items-center gap-4 text-left transition duration-300 ease-emphasized hover:-translate-y-1 hover:shadow-float disabled:opacity-60 sm:min-h-44 sm:flex-col sm:items-start sm:justify-between"
          >
            <IconTile Icon={Icon} tone={tone} />
            <span className="text-lg leading-snug font-medium">{question}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
