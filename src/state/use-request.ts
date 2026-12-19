"use client";

import { useCallback, useState } from "react";

const OFFLINE_MESSAGE = "Couldn't reach the server. Check your connection and try again.";

/** Calls one of this app's own routes. Throws an error whose message is safe to show. */
export async function callApi<T>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(OFFLINE_MESSAGE);
  }
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    const message = (result as { error?: string } | null)?.error;
    throw new Error(message ?? "The server didn't answer properly. Please try again.");
  }
  return result as T;
}

/** Tracks one piece of work at a time: whether it is running, and what went wrong if it failed. */
export function useTask() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Returns the result, or null if the work failed. */
  const run = useCallback(async <T>(work: () => Promise<T>): Promise<T | null> => {
    setIsPending(true);
    setError(null);
    try {
      return await work();
    } catch (failure) {
      setError((failure as Error).message);
      return null;
    } finally {
      setIsPending(false);
    }
  }, []);

  return { run, isPending, error };
}

/** One AI request. */
export function useRequest<T>(path: string) {
  const { run, isPending, error } = useTask();
  const send = useCallback((body: unknown) => run(() => callApi<T>("POST", path, body)), [run, path]);
  return { send, isPending, error };
}
