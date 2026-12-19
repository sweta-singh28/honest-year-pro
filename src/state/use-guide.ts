import { useSyncExternalStore } from "react";

const STORAGE_KEY = "guide-closed";
const listeners = new Set<() => void>();
let isOpen: boolean | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function readIsOpen(): boolean {
  if (isOpen === null) {
    try {
      isOpen = sessionStorage.getItem(STORAGE_KEY) === null;
    } catch {
      isOpen = true;
    }
  }
  return isOpen;
}

function setIsOpen(next: boolean) {
  isOpen = next;
  try {
    if (next) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, "yes");
  } catch {
    // Storage can be blocked. The guide still opens and closes, it just won't be remembered after a reload.
  }
  listeners.forEach((listener) => listener());
}

/** Open for every new visitor. Once closed, it stays closed in this tab until it is opened again. */
export function useGuide() {
  return { isOpen: useSyncExternalStore(subscribe, readIsOpen, () => true), setIsOpen };
}
