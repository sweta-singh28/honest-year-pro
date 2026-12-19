"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  initialState,
  upgradeState,
  yearReducer,
  type SavedState,
  type YearAction,
  type YearState,
} from "./year-state";

const STORAGE_KEY = "honest-year";

interface YearContextValue {
  state: YearState;
  dispatch: Dispatch<YearAction>;
  /** The current state, for work that finishes long after the render that started it. */
  getState: () => YearState;
  /** False until the year saved in this tab has been read back. */
  isReady: boolean;
}

const YearContext = createContext<YearContextValue | null>(null);

function loadSaved(): YearState | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? upgradeState(JSON.parse(saved) as SavedState) : null;
  } catch {
    return null;
  }
}

/** Keeps the year in this browser tab only. Closing the tab removes it. */
export function YearProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(yearReducer, initialState);
  const [isReady, markReady] = useReducer(() => true, false);
  const hasLoaded = useRef(false);
  const latestState = useRef(state);
  const getState = useCallback(() => latestState.current, []);

  useEffect(() => {
    latestState.current = state;
    if (!hasLoaded.current) {
      hasLoaded.current = true;
      const saved = loadSaved();
      if (saved) dispatch({ type: "restored", state: saved });
      markReady();
      return;
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be full or blocked. The app still works, it just won't survive a reload.
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch, getState, isReady }), [state, getState, isReady]);
  return <YearContext.Provider value={value}>{children}</YearContext.Provider>;
}

export function useYear(): YearContextValue {
  const value = useContext(YearContext);
  if (!value) throw new Error("useYear must be used inside YearProvider");
  return value;
}
