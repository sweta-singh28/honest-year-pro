"use client";

import { useMemo, useState } from "react";
import { byDate } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { mentionsPrivateTerm, parsePrivateTerms } from "@/lib/privacy";
import { ENTRY_KINDS, type Entry, type Visibility } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Button, ButtonLink, Chip, PageHeader } from "./ui";
import { YearGrid } from "./year-grid";

const VISIBILITY_LABELS: Record<Visibility, string> = {
  shareable: "Shareable",
  private: "Private",
  excluded: "Hidden from AI",
};
const PAGE_SIZE = 60;

export function EvidenceView() {
  const { state, dispatch } = useYear();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const terms = useMemo(() => parsePrivateTerms(state.privateTerms), [state.privateTerms]);

  const usedKinds = useMemo(
    () => ENTRY_KINDS.filter((option) => state.entries.some((entry) => entry.kind === option)),
    [state.entries],
  );

  const matches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.entries
      .filter((entry) => kind === "all" || entry.kind === kind)
      .filter((entry) => !query || entry.text.toLowerCase().includes(query))
      .sort(byDate);
  }, [state.entries, search, kind]);

  const setVisibility = (entries: Entry[], visibility: Visibility) =>
    dispatch({ type: "visibilityChanged", ids: entries.map((entry) => entry.id), visibility });

  return (
    <>
      <PageHeader title="Evidence">
        Every insight will point back to one of these entries. Decide what stays private before the AI reads anything.
      </PageHeader>

      <YearGrid entries={state.entries} year={state.profile.year} />

      <section className="my-4 grid gap-8 rounded-card bg-accent p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl tracking-tight">Keep it private</h2>
          <dl className="mt-4 space-y-2">
            <div>
              <dt className="inline font-medium">Private: </dt>
              <dd className="inline">used for your own insights, never sent to the story writer.</dd>
            </div>
            <div>
              <dt className="inline font-medium">Hidden from AI: </dt>
              <dd className="inline">never leaves this browser.</dd>
            </div>
          </dl>
        </div>
        <div>
          <label className="label" htmlFor="private-terms">
            Names or words to keep out of your story
          </label>
          <input
            id="private-terms"
            className="field"
            value={state.privateTerms}
            aria-describedby="private-terms-help"
            onChange={(event) => dispatch({ type: "privateTermsChanged", privateTerms: event.target.value })}
          />
          <p id="private-terms-help" className="mt-2 text-sm">
            Separate with commas, for example: Rohan, therapy, salary. Entries that mention them are left out.
          </p>
        </div>
      </section>

      <section className="card">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full max-w-md">
            <label className="label" htmlFor="search">
              Search entries
            </label>
            <input
              id="search"
              type="search"
              className="field"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Button variant="secondary" disabled={matches.length === 0} onClick={() => setVisibility(matches, "private")}>
            Mark these {matches.length} private
          </Button>
        </div>
        <div role="group" aria-label="Type of entry" className="mt-4 flex flex-wrap gap-2">
          {["all", ...usedKinds].map((option) => (
            <Chip key={option} isSelected={option === kind} onClick={() => setKind(option)}>
              <span className="inline-block first-letter:uppercase">{option}</span>
            </Chip>
          ))}
        </div>
        <p role="status" className="mt-6 mb-2 text-sm text-muted">
          {matches.length} of {state.entries.length} entries
        </p>

        <ul className="divide-y divide-line">
          {matches.slice(0, limit).map((entry) => (
            <li key={entry.id} className="grid gap-2 py-4 sm:grid-cols-[5rem_1fr_11rem] sm:gap-4">
              <p className="text-sm font-medium tabular-nums">{formatDate(entry.date)}</p>
              <div>
                <p>{entry.text}</p>
                <p className="mt-1 text-sm text-muted">
                  {entry.kind}, {entry.source}
                </p>
                {mentionsPrivateTerm(entry.text, terms) && (
                  <p className="mt-1 text-sm font-medium text-warn">Left out of your story: private word</p>
                )}
              </div>
              <select
                aria-label={`Privacy for ${formatDate(entry.date)}: ${entry.text.slice(0, 40)}`}
                className={`field self-start ${entry.visibility === "shareable" ? "" : "bg-accent-soft font-medium"}`}
                value={entry.visibility}
                onChange={(event) => setVisibility([entry], event.target.value as Visibility)}
              >
                {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/insights">Continue to insights</ButtonLink>
          {matches.length > limit && (
            <Button variant="secondary" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more entries
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
