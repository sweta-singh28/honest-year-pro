"use client";

import { useState } from "react";
import type { ChallengeResult, Insight } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { Citations } from "./citations";
import { InsightCardChallenge } from "./insight-card-challenge";
import { Button, StrengthLabel } from "./ui";

const VERDICTS: Record<ChallengeResult["verdict"], string> = {
  upheld: "Kept as it was",
  revised: "Revised",
  withdrawn: "Withdrawn",
};

export function InsightItem({ insight }: { insight: Insight }) {
  const { state, dispatch } = useYear();
  const [isChallenging, setIsChallenging] = useState(false);
  const reply = state.challengeReplies[insight.id];
  const isDismissed = insight.status === "dismissed";

  const setStatus = (status: Insight["status"]) => dispatch({ type: "insightStatusChanged", id: insight.id, status });

  return (
    <article id={insight.id} className={`card flex scroll-mt-24 flex-col ${isDismissed ? "bg-sunken" : ""}`}>
      {!isDismissed && (
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <StrengthLabel strength={insight.strength} />
          <span className="text-sm text-muted">{insight.strengthReason}</span>
          {insight.status === "revised" && <span className="text-sm font-medium">Revised with you</span>}
        </div>
      )}
      <h3 className={`text-2xl leading-tight font-medium ${isDismissed ? "text-muted line-through" : ""}`}>
        {insight.title}
      </h3>

      {!isDismissed && (
        <>
          <p className="mt-3 text-ink/85">{insight.explanation}</p>
          <Citations ids={insight.evidenceIds}>
            <p className="mt-3 text-sm">
              <span className="font-medium">What would change this:</span> {insight.wouldChange}
            </p>
          </Citations>
        </>
      )}

      <div aria-live="polite">
        {reply && (
          <p className="mt-4 rounded-2xl bg-accent-soft px-4 py-3">
            <span className="font-medium">{VERDICTS[reply.verdict]}.</span> {reply.reply}
          </p>
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {isDismissed ? (
          <Button variant="secondary" onClick={() => setStatus("active")}>
            Use this insight again
          </Button>
        ) : (
          <>
            <Button variant="secondary" aria-expanded={isChallenging} onClick={() => setIsChallenging(!isChallenging)}>
              I disagree
            </Button>
            <Button variant="secondary" onClick={() => setStatus("dismissed")}>
              Don&apos;t use this
            </Button>
          </>
        )}
      </div>
      {isChallenging && !isDismissed && (
        <InsightCardChallenge insight={insight} onDone={() => setIsChallenging(false)} />
      )}
    </article>
  );
}
