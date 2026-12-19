import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function greetingNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

/** The server can't know the visitor's time of day, so it says "Welcome" until the page is ready. */
export function useGreeting(name: string): string {
  const greeting = useSyncExternalStore(subscribe, greetingNow, () => "Welcome");
  return name ? `${greeting}, ${name}` : greeting;
}
