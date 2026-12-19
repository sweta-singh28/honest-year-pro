import { EyeOff, Lock, Send, type LucideIcon } from "lucide-react";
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
          <PrivacyCount label="Shareable" count={shareable} Icon={Send} className="bg-calendar-soft">
            Can be in your story
          </PrivacyCount>
          <PrivacyCount label="Private" count={countOf("private")} Icon={Lock} className="bg-highlight">
            For your insights only
          </PrivacyCount>
          <PrivacyCount label="Hidden from AI" count={countOf("excluded")} Icon={EyeOff} className="night">
            Never leaves this browser
          </PrivacyCount>
        </dl>
      </section>
      <section className="rounded-card bg-journal-soft p-4 sm:p-5">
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
        <p id="private-terms-help" className="mt-2 text-sm text-ink/75">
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
  Icon: LucideIcon;
  className: string;
  children: string;
}

function PrivacyCount({ label, count, Icon, className, children }: PrivacyCountProps) {
  return (
    <div className={`flex flex-col justify-between gap-4 rounded-card p-3 sm:p-5 ${className}`}>
      <dt className="text-sm font-medium">
        <Icon aria-hidden="true" className="mb-3 size-6" strokeWidth={1.75} />
        {label}
      </dt>
      <dd>
        <span className="block text-3xl font-medium tracking-tight tabular-nums">{formatNumber(count)}</span>
        <span className="block text-sm opacity-75">{children}</span>
      </dd>
    </div>
  );
}
