"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { byDate } from "@/lib/evidence";
import { formatDate, formatEntryText } from "@/lib/format";
import type { Entry } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { KIND_STYLES } from "./kinds";

interface CitationsProps {
  ids: string[];
  /** Extra context shown with the entries once they are open. */
  children?: ReactNode;
}

/** The evidence behind a claim: one button that opens the exact entries it rests on. */
export function Citations({ ids, children }: CitationsProps) {
  const { entries } = useYear().state;
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const wanted = new Set(ids);
  const cited = entries.filter((entry) => wanted.has(entry.id)).sort(byDate);

  if (cited.length === 0) return null;
  const noun = cited.length === 1 ? "entry" : "entries";
  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="group inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-accent-strong hover:underline hover:underline-offset-4"
      >
        {isOpen ? "Hide" : "Show"} {cited.length} {noun}
        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-aria-expanded:rotate-180" />
      </button>
      <div id={panelId} hidden={!isOpen}>
        <ul className="mt-1 max-h-96 divide-y overflow-y-auto divide-line rounded-2xl border border-line">
          {cited.map((entry) => (
            <CitedEntry key={entry.id} entry={entry} />
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
}

function CitedEntry({ entry }: { entry: Entry }) {
  const { date, kind, source, visibility } = entry;
  const { label, Icon, tone } = KIND_STYLES[kind];
  return (
    <li className="flex gap-3 p-3 text-sm">
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${tone.wash} ${tone.text}`}>
        <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="break-words">{formatEntryText(entry)}</p>
        <p className="mt-0.5 break-words text-muted">
          <span className="font-medium text-ink tabular-nums">{formatDate(date)}</span>, {label}, {source}
          {visibility === "private" && ", private"}
        </p>
      </div>
    </li>
  );
}
