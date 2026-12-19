"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useYear } from "@/state/year-context";
import type { YearState } from "@/state/year-state";
import { EmptyView } from "./empty-view";

interface NavItem {
  href: string;
  label: string;
  /** How much is on the page, so the menu shows progress without extra decoration. */
  count?: (state: YearState) => number;
}

const START = "/";
const NAV_ITEMS: NavItem[] = [
  { href: START, label: "Add data" },
  { href: "/overview", label: "Overview" },
  { href: "/evidence", label: "Evidence", count: (state) => state.entries.length },
  { href: "/insights", label: "Insights", count: (state) => state.analysis?.insights.length ?? 0 },
  { href: "/ask", label: "Ask", count: (state) => state.turns.length },
  { href: "/plan", label: "Plan", count: (state) => state.plan?.goals.length ?? 0 },
  { href: "/story", label: "Story" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { state, isReady } = useYear();
  const pathname = usePathname();
  const mainRef = useFocusOnNavigation(pathname);
  const current = NAV_ITEMS.find((item) => item.href === pathname);
  const needsYear = pathname !== START && state.entries.length === 0;

  return (
    <div className="md:flex">
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:rounded-md focus:bg-accent focus:p-3"
      >
        Skip to content
      </button>
      <Sidebar pathname={pathname} />
      <main ref={mainRef} tabIndex={-1} className="min-w-0 flex-1 px-5 py-8 outline-none sm:px-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {needsYear ? isReady && <EmptyView pageName={current?.label ?? "This page"} /> : children}
        </div>
      </main>
    </div>
  );
}

/** Moves focus with the page, so keyboard and screen-reader users start at the new content. */
function useFocusOnNavigation(pathname: string) {
  const mainRef = useRef<HTMLElement>(null);
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    mainRef.current?.focus();
  }, [pathname]);
  return mainRef;
}

function Sidebar({ pathname }: { pathname: string }) {
  const { state, dispatch } = useYear();
  const router = useRouter();

  const clearEverything = () => {
    if (!window.confirm("Remove all entries, insights, answers, your plan and your story?")) return;
    dispatch({ type: "cleared" });
    router.push(START);
  };

  return (
    <div className="border-b border-line md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <Link href={START} className="block px-5 pt-5 text-lg font-semibold tracking-tight md:px-6 md:pt-8">
        Honest Year
      </Link>
      <nav aria-label="Main" className="overflow-x-auto px-3 py-3 md:mt-4">
        <ul className="flex gap-1 md:flex-col">
          {NAV_ITEMS.map(({ href, label, count }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === pathname ? "page" : undefined}
                className="flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-md px-3 text-muted hover:bg-sunken hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-ink"
              >
                {label}
                <NavCount value={count?.(state) ?? 0} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {state.entries.length > 0 && (
        <div className="px-6 pb-4 text-sm md:mt-auto md:pb-8">
          <p className="hidden text-muted md:block">
            {state.profile.name || (state.profile.subject === "team" ? "Your team" : "Your year")}, {state.profile.year}
          </p>
          <button type="button" onClick={clearEverything} className="min-h-11 underline underline-offset-4">
            Clear everything
          </button>
        </div>
      )}
    </div>
  );
}

function NavCount({ value }: { value: number }) {
  if (value === 0) return null;
  return <span className="text-sm tabular-nums">{value}</span>;
}
