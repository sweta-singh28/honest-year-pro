"use client";

import { useMemo, useState } from "react";
import { byDate } from "@/lib/evidence";
import { formatDate } from "@/lib/format";
import { mentionsPrivateTerm, parsePrivateTerms } from "@/lib/privacy";
import { ENTRY_KINDS, type Entry, type Visibility } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Button, ButtonLink, PageHeader } from "./ui";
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

      <section className="panel my-10">
        <h2 className="text-xl font-semibold">Keep it private</h2>
        <dl className="my-3 grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="font-medium">Private</dt>
          <dd className="text-muted">Used for your own insights, never sent to the story writer.</dd>
          <dt className="font-medium">Hidden from AI</dt>
          <dd className="text-muted">Never leaves this browser.</dd>
        </dl>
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
        <p id="private-terms-help" className="mt-1 text-sm text-muted">
          Separate with commas, for example: Rohan, therapy, salary. Entries that mention them are left out.
        </p>
      </section>

      <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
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
        <div>
          <label className="label" htmlFor="kind">
            Type
          </label>
          <select id="kind" className="field" value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="all">All types</option>
            {ENTRY_KINDS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-muted">
          {matches.length} of {state.entries.length} entries
        </p>
        <Button variant="secondary" disabled={matches.length === 0} onClick={() => setVisibility(matches, "private")}>
          Mark these {matches.length} private
        </Button>
      </div>

      <ul className="divide-y divide-line border-y border-line">
        {matches.slice(0, limit).map((entry) => (
          <li key={entry.id} className="grid gap-2 py-4 sm:grid-cols-[5rem_1fr_11rem] sm:gap-4">
            <p className="text-sm text-muted tabular-nums">
              {formatDate(entry.date)}
            </p>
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
    </>
  );
}
