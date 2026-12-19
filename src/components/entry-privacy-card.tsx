import { formatNumber } from "@/lib/format";
import { isShareable } from "@/lib/privacy";
import type { Entry, Visibility } from "@/lib/types";

interface EntryPrivacyCardProps {
  entries: Entry[];
  terms: string[];
  privateTerms: string;
  onTermsChange: (privateTerms: string) => void;
}

export function EntryPrivacyCard({ entries, terms, privateTerms, onTermsChange }: EntryPrivacyCardProps) {
  const countOf = (visibility: Visibility) => entries.filter((entry) => entry.visibility === visibility).length;
  const shareable = entries.filter((entry) => isShareable(entry, terms)).length;
  const heldBack = countOf("shareable") - shareable;

  return (
    <section className="mb-4 grid gap-x-10 gap-y-6 rounded-card bg-accent-soft p-5 sm:p-6 lg:grid-cols-[3fr_2fr]">
      <div>
        <h2 className="text-lg font-medium">Keep it private</h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-3">
          <PrivacyCount label="Shareable" count={shareable}>
            Can appear in your story
          </PrivacyCount>
          <PrivacyCount label="Private" count={countOf("private")}>
            Used for your own insights, never sent to the story writer
          </PrivacyCount>
          <PrivacyCount label="Hidden from AI" count={countOf("excluded")}>
            Never leaves this browser
          </PrivacyCount>
        </dl>
      </div>
      <div>
        <label className="label" htmlFor="private-terms">
          Names or words to keep out of your story
        </label>
        <input
          id="private-terms"
          className="field"
          value={privateTerms}
          placeholder="Rohan, therapy, salary"
          aria-describedby="private-terms-help"
          onChange={(event) => onTermsChange(event.target.value)}
        />
        <p id="private-terms-help" className="mt-2 text-sm">
          Separate them with commas. Entries that mention them are left out
          {terms.length > 0 ? `: ${formatNumber(heldBack)} right now.` : "."}
        </p>
      </div>
    </section>
  );
}

function PrivacyCount({ label, count, children }: { label: string; count: number; children: string }) {
  return (
    <div>
      <dt className="text-sm font-medium">{label}</dt>
      <dd>
        <span className="block text-2xl font-medium tabular-nums">{formatNumber(count)}</span>
        <span className="block text-sm">{children}</span>
      </dd>
    </div>
  );
}
