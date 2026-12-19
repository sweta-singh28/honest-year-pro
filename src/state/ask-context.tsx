"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Answer } from "@/lib/types";
import { useAiEntries } from "./use-ai-entries";
import { useRequest } from "./use-request";
import { useYear } from "./year-context";

const REMEMBERED_TURNS = 5;

interface AskContextValue {
  ask: (question: string) => Promise<void>;
  /** The latest question that has no answer yet: still being worked on, or failed. */
  openQuestion: string | null;
  isPending: boolean;
  error: string | null;
}

const AskContext = createContext<AskContextValue | null>(null);

/** Lives above the pages, so a question asked anywhere is still being answered after moving to another page. */
export function AskProvider({ children }: { children: ReactNode }) {
  const { getState, dispatch } = useYear();
  const { selected } = useAiEntries();
  const { send, isPending, error } = useRequest<Answer>("/api/ask");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const ask = useCallback(
    async (question: string) => {
      const { profile, analysis, turns } = getState();
      setOpenQuestion(question);
      const answer = await send({
        profile,
        entries: selected,
        insights: analysis?.insights ?? [],
        question,
        history: turns
          .slice(-REMEMBERED_TURNS)
          .map((turn) => ({ question: turn.question, answer: turn.answer.answer })),
      });
      if (!answer) return;
      setOpenQuestion(null);
      // The year may have been cleared while the answer was on its way.
      if (getState().entries.length > 0) dispatch({ type: "answered", turn: { question, answer } });
    },
    [getState, dispatch, selected, send],
  );

  const value = useMemo(() => ({ ask, openQuestion, isPending, error }), [ask, openQuestion, isPending, error]);
  return <AskContext.Provider value={value}>{children}</AskContext.Provider>;
}

export function useAsk(): AskContextValue {
  const value = useContext(AskContext);
  if (!value) throw new Error("useAsk must be used inside AskProvider");
  return value;
}
