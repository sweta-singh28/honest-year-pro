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
    <section aria-label="Privacy" className="card my-4 grid gap-x-12 gap-y-6 sm:p-7 lg:grid-cols-2">
      <dl className="grid grid-cols-3 gap-4">
        <PrivacyCount label="Shareable" count={shareable} />
        <PrivacyCount label="Private" count={countOf("private")} />
        <PrivacyCount label="Hidden from AI" count={countOf("excluded")} />
      </dl>
      <div>
        <label className="label" htmlFor="private-terms">
          Words to keep out of your story
        </label>
        <input
          id="private-terms"
          className="field"
          value={privateTerms}
          placeholder="Rohan, therapy, salary"
          aria-describedby="private-terms-help"
          onChange={(event) => onTermsChange(event.target.value)}
        />
        <p id="private-terms-help" className="mt-2 text-sm text-muted">
          {terms.length > 0
            ? `${formatNumber(heldBack)} entries left out because of these.`
            : "Separate them with commas."}
        </p>
      </div>
    </section>
  );
}

function PrivacyCount({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-4xl font-medium tracking-tight tabular-nums">{formatNumber(count)}</dd>
    </div>
  );
}
