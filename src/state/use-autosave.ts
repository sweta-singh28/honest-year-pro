"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SaveResult } from "@/lib/account";
import { entriesForAi } from "@/lib/privacy";
import { callApi } from "./use-request";
import { useYear } from "./year-context";
import type { YearState } from "./year-state";

const SAVE_DELAY_MS = 800;

export type SaveStatus = "saving" | "saved" | "failed";

/**
 * Saves the year shortly after each change, without the entries hidden from the AI.
 * Saves run one at a time, so an older version can never replace a newer one.
 */
export function useAutosave(isActive: boolean, onSaved: (result: SaveResult) => void) {
  const { state, getState } = useYear();
  const [status, setStatus] = useState<SaveStatus>("saved");
  const lastSaved = useRef<YearState | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const saveNow = useCallback((): Promise<boolean> => {
    const save = async () => {
      const current = getState();
      if (current === lastSaved.current || current.entries.length === 0) return true;
      setStatus("saving");
      try {
        const year = { ...current, entries: entriesForAi(current.entries) };
        onSaved(await callApi<SaveResult>("PUT", "/api/year", { state: year }));
        lastSaved.current = current;
        setStatus("saved");
        return true;
      } catch {
        setStatus("failed");
        return false;
      }
    };
    const result = queue.current.then(save);
    queue.current = result;
    return result;
  }, [getState, onSaved]);

  /** Tells autosave that this version is already stored. */
  const markSaved = useCallback((year: YearState) => {
    lastSaved.current = year;
    setStatus("saved");
  }, []);

  useEffect(() => {
    if (!isActive || state.entries.length === 0 || state === lastSaved.current) return;
    const timer = setTimeout(saveNow, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isActive, state, saveNow]);

  return { status, saveNow, markSaved };
}
