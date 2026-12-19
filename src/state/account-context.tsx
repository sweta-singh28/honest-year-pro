"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Account, AccountSnapshot, Credentials, SavedYear, SaveResult } from "@/lib/account";
import { useAutosave, type SaveStatus } from "./use-autosave";
import { callApi } from "./use-request";
import { useYear } from "./year-context";
import { initialState, upgradeState, type SavedState } from "./year-state";

/** Remembers which saved version this tab holds, so a reload doesn't ask which year to keep. */
const SYNC_KEY = "honest-year-synced";

const NO_ACCOUNT: AccountSnapshot = { isAvailable: false, account: null, saved: null, sharedStoryId: null };

interface AccountContextValue {
  /** False when this site has no database, so accounts are hidden. */
  isAvailable: boolean;
  account: Account | null;
  saveStatus: SaveStatus;
  /** A saved year that differs from the one in this tab. Nothing is saved until the user picks one. */
  conflict: SavedYear | null;
  sharedStoryId: string | null;
  signIn: (credentials: Credentials) => Promise<AccountSnapshot>;
  signUp: (credentials: Credentials) => Promise<AccountSnapshot>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** Empties this tab, and the saved year too when signed in. */
  clearYear: () => Promise<void>;
  openSavedYear: () => void;
  keepThisYear: () => void;
  saveNow: () => Promise<boolean>;
  startSharing: () => Promise<void>;
  stopSharing: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

function rememberSync(accountId: string, savedAt: string): void {
  try {
    sessionStorage.setItem(SYNC_KEY, syncMark(accountId, savedAt));
  } catch {
    // Without storage the app asks again after a reload, which is safe.
  }
}

/** A year loaded after this is a new one, even in the same tab. */
function forgetSync(): void {
  try {
    sessionStorage.removeItem(SYNC_KEY);
  } catch {
    // Nothing was stored either.
  }
}

function syncMark(accountId: string, savedAt: string): string {
  return `${accountId} ${new Date(savedAt).getTime()}`;
}

function isSynced(accountId: string, savedAt: string): boolean {
  try {
    return sessionStorage.getItem(SYNC_KEY) === syncMark(accountId, savedAt);
  } catch {
    return false;
  }
}

/** Connects the year in this tab to the visitor's account. Guests can ignore it completely. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const { dispatch, getState, isReady } = useYear();
  const [snapshot, setSnapshot] = useState(NO_ACCOUNT);
  const [conflict, setConflict] = useState<SavedYear | null>(null);
  const accountId = snapshot.account?.id ?? null;

  const onSaved = useCallback(
    ({ savedAt, canStayShared }: SaveResult) => {
      if (accountId) rememberSync(accountId, savedAt);
      if (!canStayShared) setSnapshot((current) => ({ ...current, sharedStoryId: null }));
    },
    [accountId],
  );
  const { status: saveStatus, saveNow, markSaved } = useAutosave(accountId !== null && conflict === null, onSaved);

  const openYear = useCallback(
    (owner: Account, saved: SavedYear) => {
      const year = upgradeState(saved.state as SavedState);
      markSaved(year);
      rememberSync(owner.id, saved.savedAt);
      dispatch({ type: "restored", state: year });
      setConflict(null);
    },
    [dispatch, markSaved],
  );

  const receive = useCallback(
    (next: AccountSnapshot): AccountSnapshot => {
      setSnapshot(next);
      setConflict(null);
      const { account, saved } = next;
      if (account && saved) {
        if (getState().entries.length === 0) openYear(account, saved);
        else if (!isSynced(account.id, saved.savedAt)) setConflict(saved);
      }
      return next;
    },
    [getState, openYear],
  );

  useEffect(() => {
    if (!isReady) return;
    // If this fails the app stays in guest mode, which needs no account.
    callApi<AccountSnapshot>("GET", "/api/account").then(receive, () => undefined);
  }, [isReady, receive]);

  const value = useMemo<AccountContextValue>(() => {
    const emptyTab = () => {
      forgetSync();
      markSaved(initialState);
      dispatch({ type: "cleared" });
    };
    return {
      isAvailable: snapshot.isAvailable,
      account: snapshot.account,
      sharedStoryId: snapshot.sharedStoryId,
      saveStatus,
      conflict,
      saveNow: conflict ? async () => true : saveNow,
      signIn: async (credentials) =>
        receive(await callApi<AccountSnapshot>("POST", "/api/account/sign-in", credentials)),
      signUp: async (credentials) =>
        receive(await callApi<AccountSnapshot>("POST", "/api/account/sign-up", credentials)),
      signOut: async () => {
        const next = await callApi<AccountSnapshot>("POST", "/api/account/sign-out");
        emptyTab();
        receive(next);
      },
      deleteAccount: async () => {
        const next = await callApi<AccountSnapshot>("DELETE", "/api/account");
        emptyTab();
        receive(next);
      },
      clearYear: async () => {
        if (snapshot.account) {
          // Waits for a save that is still running, so it can't bring the year back.
          await saveNow();
          await callApi("DELETE", "/api/year");
          setSnapshot((current) => ({ ...current, saved: null, sharedStoryId: null }));
          setConflict(null);
        }
        emptyTab();
      },
      openSavedYear: () => {
        if (snapshot.account && conflict) openYear(snapshot.account, conflict);
      },
      keepThisYear: () => setConflict(null),
      startSharing: async () => {
        if (!(await saveNow())) throw new Error("Your year couldn't be saved, so the link wasn't created. Try again.");
        const { sharedStoryId } = await callApi<{ sharedStoryId: string }>("POST", "/api/share");
        setSnapshot((current) => ({ ...current, sharedStoryId }));
      },
      stopSharing: async () => {
        await callApi("DELETE", "/api/share");
        setSnapshot((current) => ({ ...current, sharedStoryId: null }));
      },
    };
  }, [snapshot, saveStatus, conflict, saveNow, receive, openYear, markSaved, dispatch]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside AccountProvider");
  return value;
}
