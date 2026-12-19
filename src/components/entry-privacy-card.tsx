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
    <div className="mb-4 grid gap-4 lg:grid-cols-2">
      <section aria-label="Privacy at a glance">
        <dl className="grid h-full grid-cols-3 gap-4 max-sm:gap-2">
          <PrivacyCount label="Shareable" count={shareable} color="bg-calendar">
            Can be in your story
          </PrivacyCount>
          <PrivacyCount label="Private" count={countOf("private")} color="bg-expense">
            For your insights only
          </PrivacyCount>
          <PrivacyCount label="Hidden from AI" count={countOf("excluded")} color="bg-ink">
            Never leaves this browser
          </PrivacyCount>
        </dl>
      </section>
      <section className="card">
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
      </section>
    </div>
  );
}

interface PrivacyCountProps {
  label: string;
  count: number;
  color: string;
  children: string;
}

function PrivacyCount({ label, count, color, children }: PrivacyCountProps) {
  return (
    <div className="card flex flex-col justify-between gap-4 max-sm:p-4">
      <dt className="flex items-center gap-2 text-sm font-medium">
        <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${color}`} />
        {label}
      </dt>
      <dd>
        <span className="block text-4xl font-medium tracking-tighter tabular-nums">{formatNumber(count)}</span>
        <span className="block text-sm text-muted">{children}</span>
      </dd>
    </div>
  );
}
