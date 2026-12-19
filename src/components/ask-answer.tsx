import type { Turn } from "@/state/year-state";
import { AskExchange } from "./ask-exchange";
import { Citations } from "./citations";
import { StrengthLabel } from "./ui";

export function AskAnswer({ turn: { question, answer } }: { turn: Turn }) {
  return (
    <article>
      <AskExchange question={question}>
        <p className="text-2xl leading-snug font-medium tracking-tight">{answer.answer}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
          <StrengthLabel strength={answer.strength} />
          {answer.strengthReason}
        </p>
        {answer.points.length > 0 && (
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {answer.points.map((point) => (
              <li key={point.claim} className="py-4">
                <p>{point.claim}</p>
                <Citations ids={point.evidenceIds} />
              </li>
            ))}
          </ul>
        )}
        {answer.unsupported.length > 0 && (
          <div className="mt-4 rounded-2xl bg-accent-soft px-4 py-3 text-warn">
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
