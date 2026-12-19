"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import type { YearState } from "@/state/year-state";
import { EmptyView } from "./empty-view";
import { SavedYearChoice } from "./saved-year-choice";
import { ErrorMessage } from "./ui";

interface NavItem {
  href: string;
  label: string;
  /** How much is on the page, so the menu shows progress without extra decoration. */
  count?: (state: YearState) => number;
}

const START = "/";
const ACCOUNT = "/account";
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
  const needsYear = current !== undefined && pathname !== START && state.entries.length === 0;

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
          <SavedYearChoice />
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
  const { state } = useYear();
  const { isAvailable, account } = useAccount();

  return (
    <div className="border-b border-line md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <Link href={START} className="block px-5 pt-5 text-lg font-semibold tracking-tight md:px-6 md:pt-8">
        Honest Year
      </Link>
      <nav aria-label="Main" className="overflow-x-auto px-3 py-3 md:mt-4">
        <ul className="flex gap-1 md:flex-col">
          {NAV_ITEMS.map(({ href, label, count }) => (
            <NavLink key={href} href={href} isCurrent={href === pathname} count={count?.(state)}>
              {label}
            </NavLink>
          ))}
          {isAvailable && (
            <NavLink href={ACCOUNT} isCurrent={pathname === ACCOUNT}>
              {account ? "Account" : "Sign in"}
            </NavLink>
          )}
        </ul>
      </nav>
      {state.entries.length > 0 && <YearStatus />}
    </div>
  );
}

interface NavLinkProps {
  href: string;
  isCurrent: boolean;
  count?: number;
  children: string;
}

function NavLink({ href, isCurrent, count = 0, children }: NavLinkProps) {
  return (
    <li>
      <Link
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        className="flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-md px-3 text-muted hover:bg-sunken hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-ink"
      >
        {children}
        {count > 0 && <span className="text-sm tabular-nums">{count}</span>}
      </Link>
    </li>
  );
}

/** Whose year is open, where it is kept, and the way to remove it. */
function YearStatus() {
  const { profile } = useYear().state;
  const { account, clearYear } = useAccount();
  const { run, isPending, error } = useTask();
  const router = useRouter();

  const clearEverything = () => {
    const alsoSaved = account ? " Your saved year and story link are deleted too." : "";
    if (!window.confirm(`Remove all entries, insights, answers, your plan and your story?${alsoSaved}`)) return;
    void run(async () => {
      await clearYear();
      router.push(START);
    });
  };

  return (
    <div className="px-6 pb-4 text-sm md:mt-auto md:pb-8">
      <p className="hidden text-muted md:block">
        {profile.name || (profile.subject === "team" ? "Your team" : "Your year")}, {profile.year}
      </p>
      <SaveLine />
      <button
        type="button"
        onClick={clearEverything}
        disabled={isPending}
        className="min-h-11 underline underline-offset-4"
      >
        Clear everything
      </button>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}

const SAVE_LABELS = { saving: "Saving", saved: "Saved to your account" } as const;

function SaveLine() {
  const { account, conflict, saveStatus, saveNow } = useAccount();

  if (!account) return <p className="text-muted">Kept in this tab only</p>;
  if (conflict) return <p className="text-warn">Not saved yet</p>;
  if (saveStatus === "failed") {
    return (
      <p role="alert" className="text-danger">
        Not saved.{" "}
        <button type="button" onClick={saveNow} className="min-h-11 underline underline-offset-4">
          Try again
        </button>
      </p>
    );
  }
  return <p className="text-muted">{SAVE_LABELS[saveStatus]}</p>;
}
