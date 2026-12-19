const WINDOW_MS = 60_000;
const MAX_TRACKED_CLIENTS = 5_000;

/** How many requests one visitor may make to a group of routes each minute. */
export interface Allowance {
  group: string;
  perMinute: number;
}

interface Window {
  startedAt: number;
  count: number;
}

const windows = new Map<string, Window>();

/** Fixed-window limit per client. Held in memory, so each server instance counts separately. */
export function isRateLimited(clientId: string, { group, perMinute }: Allowance, now: number = Date.now()): boolean {
  const key = `${group} ${clientId}`;
  const current = windows.get(key);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    if (windows.size >= MAX_TRACKED_CLIENTS) windows.clear();
    windows.set(key, { startedAt: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > perMinute;
}
