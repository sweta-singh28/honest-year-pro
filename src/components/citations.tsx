"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { byDate } from "@/lib/evidence";
import { formatDate, formatEntryText } from "@/lib/format";
import type { Entry } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { IconTile } from "./icon-tile";
import { KIND_STYLES } from "./kinds";

/** The entries that a claim rests on, oldest first. */
export function useCitedEntries(ids: string[]): Entry[] {
  const { entries } = useYear().state;
  const wanted = new Set(ids);
  return entries.filter((entry) => wanted.has(entry.id)).sort(byDate);
}

/** One button that opens the exact entries behind a claim. */
export function Citations({ ids }: { ids: string[] }) {
  const cited = useCitedEntries(ids);
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  if (cited.length === 0) return null;
  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="group inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-accent-strong hover:underline hover:underline-offset-4"
      >
        {isOpen ? "Hide" : "Show"} {cited.length} {cited.length === 1 ? "entry" : "entries"}
        <ChevronDown aria-hidden="true" className="size-4 group-aria-expanded:rotate-180" />
      </button>
      <div id={panelId} hidden={!isOpen}>
        <EntryList entries={cited} />
      </div>
    </div>
  );
}

export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-xl bg-sunken px-3">
      {entries.map((entry) => {
        const { label, Icon, tone } = KIND_STYLES[entry.kind];
        return (
          <li key={entry.id} className="flex gap-3 py-3 text-sm">
            <IconTile Icon={Icon} tone={tone} />
            <div className="min-w-0">
              <p className="wrap-break-word">{formatEntryText(entry)}</p>
              <p className="mt-0.5 wrap-break-word text-muted">
                <span className="font-medium text-ink tabular-nums">{formatDate(entry.date)}</span>, {label},{" "}
                {entry.source}
                {entry.visibility === "private" && ", private"}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
