"use client";

import { useState } from "react";
import type { ChallengeResult, Insight } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { EntryList, useCitedEntries } from "./citations";
import { EvidenceMonths } from "./evidence-months";
import { InsightCardChallenge } from "./insight-card-challenge";
import { insightKindStyle } from "./insight-kinds";
import { Button, StrengthLabel } from "./ui";

const VERDICTS: Record<ChallengeResult["verdict"], string> = {
  upheld: "Kept as it was",
  revised: "Revised",
  withdrawn: "Withdrawn",
};

/** One insight in full: the claim, when it happened, the entries that prove it, and a way to argue with it. */
export function InsightDetail({ insight }: { insight: Insight }) {
  const { state, dispatch } = useYear();
  const [isChallenging, setIsChallenging] = useState(false);
  const cited = useCitedEntries(insight.evidenceIds);
  const reply = state.challengeReplies[insight.id];
  const isDismissed = insight.status === "dismissed";

  const setStatus = (status: Insight["status"]) => dispatch({ type: "insightStatusChanged", id: insight.id, status });

  return (
    <article className="card space-y-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <span className="font-medium text-ink">{insightKindStyle(insight.kind).label}</span>
        <StrengthLabel strength={insight.strength} />
        {insight.strengthReason}
        {insight.status === "revised" && <span className="font-medium text-ink">Revised with you</span>}
      </div>

      <div>
        <h2
          className={`text-2xl leading-tight font-medium sm:text-3xl ${isDismissed ? "text-muted line-through" : ""}`}
        >
          {insight.title}
        </h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed">{insight.explanation}</p>
      </div>

      <div aria-live="polite">
        {reply && (
          <p className="rounded-xl bg-accent-soft px-4 py-3">
            <span className="font-medium">{VERDICTS[reply.verdict]}.</span> {reply.reply}
          </p>
        )}
      </div>

      <section aria-label="Proof">
        <h3 className="mb-3 font-medium">
          The proof, {cited.length} {cited.length === 1 ? "entry" : "entries"}
        </h3>
        <div className="mb-3">
          <EvidenceMonths entries={cited} year={state.profile.year} />
        </div>
        <EntryList entries={cited} />
      </section>

      <p className="text-sm text-muted">
        <span className="font-medium text-ink">What would change this:</span> {insight.wouldChange}
      </p>

      <div className="flex flex-wrap gap-2">
        {isDismissed ? (
          <Button onClick={() => setStatus("active")}>Use this insight again</Button>
        ) : (
          <>
            <Button aria-expanded={isChallenging} onClick={() => setIsChallenging(!isChallenging)}>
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
