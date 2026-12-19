"use client";

import { useId, useState, type ReactNode } from "react";
import { byDate } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { useYear } from "@/state/year-context";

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
        className="link min-h-9 text-sm"
      >
        {isOpen ? "Hide" : "Show"} {cited.length} {noun}
      </button>
      <div id={panelId} hidden={!isOpen}>
        <ul className="mt-2 space-y-1">
          {cited.map((entry) => (
            <li
              key={entry.id}
              className="grid gap-x-4 rounded-xl bg-sunken px-4 py-3 text-sm sm:grid-cols-[4.5rem_1fr]"
            >
              <span className="font-medium tabular-nums">{formatDate(entry.date)}</span>
              <div>
                <p>{entry.text}</p>
                <p className="text-muted">
                  {entry.source}
                  {entry.visibility === "private" && ", private"}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
}
