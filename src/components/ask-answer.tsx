import { ChevronDown } from "lucide-react";
import type { Turn } from "@/state/year-state";
import { useYear } from "@/state/year-context";
import { Question } from "./ask-question";
import { Citations, useCitedEntries } from "./citations";
import { EvidenceMonths } from "./evidence-months";
import { StrengthLabel } from "./ui";

/** A short answer first. Everything behind it is one click away. */
export function AskAnswer({ turn: { question, answer } }: { turn: Turn }) {
  const { profile } = useYear().state;
  const cited = useCitedEntries(answer.points.flatMap((point) => point.evidenceIds));
  const isThin = answer.strength === "thin";

  return (
    <article>
      <Question>{question}</Question>
      <div className="mt-2.5 rounded-2xl rounded-bl-md bg-sunken p-3.5">
        <p className="leading-relaxed">{answer.answer}</p>
        {isThin && answer.missing && <p className="mt-2 text-sm text-warn">What&apos;s missing: {answer.missing}</p>}
        <div className="mt-3">
          <StrengthLabel strength={answer.strength} />
        </div>
      </div>

      <details className="group mt-1 px-1 text-sm">
        <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-1.5 font-medium text-accent-strong hover:underline hover:underline-offset-4">
          See the proof
          <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
        </summary>
        <div className="space-y-3 pb-2">
          <p className="text-muted">{answer.strengthReason}</p>
          {cited.length > 0 && <EvidenceMonths entries={cited} year={profile.year} />}
          {answer.points.map((point) => (
            <div key={point.claim} className="rounded-xl border border-line p-3">
              <p>{point.claim}</p>
              <Citations ids={point.evidenceIds} />
            </div>
          ))}
          {!isThin && answer.missing && <p className="text-muted">What&apos;s missing: {answer.missing}</p>}
        </div>
      </details>

      {answer.unsupported.length > 0 && (
        <div className="mt-1 rounded-xl bg-expense/14 px-4 py-3 text-sm text-warn">
          <p className="font-medium">Guesses with no entry behind them</p>
          <ul className="list-disc pl-5">
            {answer.unsupported.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
