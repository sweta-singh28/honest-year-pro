"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { byDate } from "@/lib/evidence";
import { mentionsPrivateTerm, parsePrivateTerms } from "@/lib/privacy";
import type { Entry, EntryKind, Visibility } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { EntryPrivacyCard } from "./entry-privacy-card";
import { EntryRow } from "./entry-row";
import { KIND_STYLES, KINDS_IN_ORDER } from "./kinds";
import { Button, ButtonLink, Chip, PageHeader } from "./ui";

const PAGE_SIZE = 60;

export function EvidenceView() {
  const { state, dispatch } = useYear();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<EntryKind | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const terms = useMemo(() => parsePrivateTerms(state.privateTerms), [state.privateTerms]);

  const usedKinds = useMemo(
    () => KINDS_IN_ORDER.filter((option) => state.entries.some((entry) => entry.kind === option)),
    [state.entries],
  );

  const matches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.entries
      .filter((entry) => kind === null || entry.kind === kind)
      .filter((entry) => !query || entry.text.toLowerCase().includes(query))
      .sort(byDate);
  }, [state.entries, search, kind]);

  const setVisibility = (entries: Entry[], visibility: Visibility) =>
    dispatch({ type: "visibilityChanged", ids: entries.map((entry) => entry.id), visibility });

  return (
    <>
      <PageHeader title="Evidence" actions={<ButtonLink href="/insights">Continue to insights</ButtonLink>}>
        Every insight points back to one of these entries. Decide what stays private before the AI reads anything.
      </PageHeader>

      <EntryPrivacyCard
        entries={state.entries}
        terms={terms}
        privateTerms={state.privateTerms}
        onTermsChange={(privateTerms) => dispatch({ type: "privateTermsChanged", privateTerms })}
      />

      <section className="card" aria-label="Entries">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted"
              strokeWidth={1.75}
            />
            <input
              type="search"
              aria-label="Search entries"
              placeholder="Search entries"
              className="field rounded-3xl pl-11"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div role="group" aria-label="Type of entry" className="flex flex-wrap gap-2">
            <Chip isSelected={kind === null} onClick={() => setKind(null)}>
              All
            </Chip>
            {usedKinds.map((option) => {
              const { label, Icon, tone } = KIND_STYLES[option];
              const isSelected = option === kind;
              return (
                <Chip key={option} isSelected={isSelected} onClick={() => setKind(option)}>
                  <Icon aria-hidden="true" className={isSelected ? "" : tone.text} strokeWidth={1.75} />
                  {label}
                </Chip>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p role="status" className="text-sm text-muted tabular-nums">
            {matches.length} of {state.entries.length} entries
          </p>
          <Button variant="secondary" disabled={matches.length === 0} onClick={() => setVisibility(matches, "private")}>
            Mark these {matches.length} private
          </Button>
        </div>

        <ul className="divide-y divide-line">
          {matches.slice(0, limit).map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              hasPrivateWord={mentionsPrivateTerm(entry.text, terms)}
              onVisibilityChange={(visibility) => setVisibility([entry], visibility)}
            />
          ))}
        </ul>

        {matches.length > limit && (
          <div className="mt-4">
            <Button variant="secondary" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more entries
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
