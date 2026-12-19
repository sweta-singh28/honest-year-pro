import type { Turn } from "@/state/year-state";
import { useYear } from "@/state/year-context";
import { AskExchange } from "./ask-exchange";
import { Citations, useCitedEntries } from "./citations";
import { EvidenceMonths } from "./evidence-months";
import { StrengthLabel } from "./ui";

/** The answer on the left, and where in the year its proof sits on the right. */
export function AskAnswer({ turn: { question, answer } }: { turn: Turn }) {
  const { profile } = useYear().state;
  const cited = useCitedEntries(answer.points.flatMap((point) => point.evidenceIds));

  return (
    <article>
      <AskExchange question={question}>
        <div className="mt-4 grid items-end gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <p className="max-w-3xl text-2xl leading-snug font-medium tracking-tight">{answer.answer}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
              <StrengthLabel strength={answer.strength} />
              {answer.strengthReason}
            </p>
          </div>
          {cited.length > 0 && <EvidenceMonths entries={cited} year={profile.year} />}
        </div>

        {answer.points.length > 0 && (
          <ul className="mt-5 grid items-start gap-3 md:grid-cols-2">
            {answer.points.map((point) => (
              <li key={point.claim} className="rounded-xl border border-line p-4">
                <p>{point.claim}</p>
                <Citations ids={point.evidenceIds} />
              </li>
            ))}
          </ul>
        )}
        {answer.unsupported.length > 0 && (
          <div className="mt-4 rounded-xl bg-expense/14 px-4 py-3 text-warn">
            <p className="font-medium">Guesses with no entry behind them</p>
            <ul className="list-disc pl-5">
              {answer.unsupported.map((claim) => (
                <li key={claim}>{claim}</li>
              ))}
            </ul>
          </div>
        )}
        {answer.missing && (
          <p className="mt-4 text-sm text-muted">
            <span className="font-medium text-ink">What&apos;s missing:</span> {answer.missing}
          </p>
        )}
      </AskExchange>
    </article>
  );
}
