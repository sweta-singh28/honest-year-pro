import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { ChallengeResult, Insight } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { EntryList, useCitedEntries } from "./citations";
import { EvidenceMonths } from "./evidence-months";
import { InsightCardChallenge } from "./insight-card-challenge";
import { Button, StrengthLabel } from "./ui";

const VERDICTS: Record<ChallengeResult["verdict"], string> = {
  upheld: "Kept as it was",
  revised: "Revised",
  withdrawn: "Withdrawn",
};

/** The claim and how sure it is. The proof is one click away, and so is a way to argue with it. */
export function InsightDetail({ insight }: { insight: Insight }) {
  const { state, dispatch } = useYear();
  const [isChallenging, setIsChallenging] = useState(false);
  const cited = useCitedEntries(insight.evidenceIds);
  const reply = state.challengeReplies[insight.id];
  const isDismissed = insight.status === "dismissed";

  const setStatus = (status: Insight["status"]) => dispatch({ type: "insightStatusChanged", id: insight.id, status });

  return (
    <div className="space-y-4">
      <p className="max-w-3xl leading-relaxed">{insight.explanation}</p>
      <div aria-live="polite" className="empty:hidden">
        {reply && (
          <p className="max-w-3xl rounded-xl bg-accent-soft px-4 py-3">
            <span className="font-medium">{VERDICTS[reply.verdict]}.</span> {reply.reply}
          </p>
        )}
      </div>

      <details className="group">
        <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-3 text-sm font-medium">
          <StrengthLabel strength={insight.strength} />
          <span className="flex items-center gap-1.5 text-accent-strong group-hover:underline group-hover:underline-offset-4">
            See the proof, {cited.length} {cited.length === 1 ? "entry" : "entries"}
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
          </span>
        </summary>
        <div className="mt-3 space-y-4">
          <EvidenceMonths entries={cited} year={state.profile.year} />
          <EntryList entries={cited} />
          <p className="text-sm text-muted">What would change this: {insight.wouldChange}</p>
        </div>
      </details>

      {isChallenging && !isDismissed ? (
        <InsightCardChallenge insight={insight} onDone={() => setIsChallenging(false)} />
      ) : (
        <div className="flex flex-wrap gap-2">
          {isDismissed ? (
            <Button variant="secondary" onClick={() => setStatus("active")}>
              Use this insight again
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setIsChallenging(true)}>
                I disagree
              </Button>
              <Button variant="quiet" onClick={() => setStatus("dismissed")}>
                Don&apos;t use this
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
