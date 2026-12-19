"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import type { YearState } from "@/state/year-state";
import { AskField } from "./ask-field";
import { EmptyView } from "./empty-view";
import { SavedYearChoice } from "./saved-year-choice";
import { Button, ButtonLink, ErrorMessage } from "./ui";

interface NavItem {
  href: string;
  label: string;
  /** How much is on the page, so the menu doubles as a progress report. */
  count?: (state: YearState) => number;
}

const START = "/";
const ASK = "/ask";
const ACCOUNT = "/account";
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Collect",
    items: [
      { href: START, label: "Add data" },
      { href: "/evidence", label: "Evidence", count: (state) => state.entries.length },
    ],
  },
  {
    title: "Understand",
    items: [
      { href: "/overview", label: "Overview" },
      { href: "/insights", label: "Insights", count: (state) => state.analysis?.insights.length ?? 0 },
      { href: ASK, label: "Ask", count: (state) => state.turns.length },
    ],
  },
  {
    title: "Move forward",
    items: [
      { href: "/plan", label: "Plan", count: (state) => state.plan?.goals.length ?? 0 },
      { href: "/story", label: "Story" },
    ],
  },
];
const NAV_ITEMS = NAV_GROUPS.flatMap(({ items }) => items);

export function AppShell({ children }: { children: ReactNode }) {
  const { state, isReady } = useYear();
  const pathname = usePathname();
  const mainRef = useFocusOnNavigation(pathname);
  const current = NAV_ITEMS.find((item) => item.href === pathname);
  const needsYear = current !== undefined && pathname !== START && state.entries.length === 0;

  return (
    <div className="lg:grid lg:grid-cols-[17.5rem_1fr]">
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:m-3 focus:rounded-3xl focus:bg-ink focus:px-6 focus:py-3 focus:text-surface"
      >
        Skip to content
      </button>
      <Sidebar pathname={pathname} />
      <div className="min-w-0 px-4 pb-16 sm:px-8 lg:pl-2">
        <TopBar pathname={pathname} />
        <main ref={mainRef} tabIndex={-1} className="mx-auto max-w-7xl pt-6 outline-none sm:pt-8">
          <SavedYearChoice />
          <div key={pathname} className="animate-enter">
            {needsYear ? isReady && <EmptyView pageName={current.label} /> : children}
          </div>
        </main>
      </div>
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

/** A question can be asked from any page. The answer opens on the Ask page, which has a larger field of its own. */
function TopBar({ pathname }: { pathname: string }) {
  const { state } = useYear();
  const router = useRouter();
  const canAsk = state.entries.length > 0 && pathname !== ASK;

  return (
    <div className="mx-auto grid max-w-7xl items-center gap-4 pt-2 lg:min-h-20 lg:grid-cols-3 lg:pt-5">
      <div className="lg:col-span-2">
        {canAsk && <AskField label={`Ask anything about ${state.profile.year}`} onAsk={() => router.push(ASK)} />}
      </div>
      <div className="hidden justify-self-end lg:block">
        <AccountLink isCurrent={pathname === ACCOUNT} />
      </div>
    </div>
  );
}

function AccountLink({ isCurrent }: { isCurrent: boolean }) {
  const { isAvailable, account } = useAccount();
  if (!isAvailable || (isCurrent && !account)) return null;
  if (!account) {
    return (
      <ButtonLink href={ACCOUNT} variant="strong">
        Sign in
      </ButtonLink>
    );
  }
  return (
    <Link
      href={ACCOUNT}
      aria-label={`Account, ${account.email}`}
      aria-current={isCurrent ? "page" : undefined}
      className="flex size-11 items-center justify-center rounded-full bg-accent text-lg font-medium uppercase hover:bg-accent-strong"
    >
      {account.email.charAt(0)}
    </Link>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  const { state } = useYear();
  // Remembers where the phone menu was opened, so going to another page closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isOpen = menuPath === pathname;

  return (
    <div className="px-4 pt-4 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:px-4 lg:pb-6">
      <div className="flex items-center justify-between gap-3">
        <Link href={START} className="rounded-2xl py-3 text-2xl font-medium tracking-tight lg:px-4">
          Honest <span className="rounded-lg bg-accent px-1.5">Year</span>
        </Link>
        <div className="flex items-center gap-2 lg:hidden">
          <AccountLink isCurrent={pathname === ACCOUNT} />
          <Button
            variant="secondary"
            aria-expanded={isOpen}
            aria-controls="main-menu"
            onClick={() => setMenuPath(isOpen ? null : pathname)}
          >
            Menu
          </Button>
        </div>
      </div>
      <div
        id="main-menu"
        className={`${isOpen ? "block" : "hidden"} max-lg:mt-3 max-lg:rounded-card max-lg:bg-surface max-lg:p-3 lg:flex lg:flex-1 lg:flex-col`}
      >
        <nav aria-label="Main" className="grid gap-x-3 sm:max-lg:grid-cols-3 lg:mt-4">
          {NAV_GROUPS.map(({ title, items }) => (
            <div key={title} className="mb-4">
              <h2 className="px-4 pb-1 text-sm text-muted">{title}</h2>
              <ul>
                {items.map(({ href, label, count }) => (
                  <NavLink key={href} href={href} isCurrent={href === pathname} count={count?.(state)}>
                    {label}
                  </NavLink>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {state.entries.length > 0 && <YearStatus />}
      </div>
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
        className="flex min-h-12 items-center justify-between gap-3 rounded-3xl px-4 font-medium transition-colors hover:bg-tonal aria-[current=page]:bg-accent"
      >
        {children}
        {count > 0 && <span className="text-sm font-normal tabular-nums">{count}</span>}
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
    <div className="rounded-3xl bg-sunken p-4 text-sm lg:mt-auto lg:bg-surface">
      <p className="font-medium">
        {profile.name || (profile.subject === "team" ? "Your team" : "Your year")}, {profile.year}
      </p>
      <SaveLine />
      <button
        type="button"
        onClick={clearEverything}
        disabled={isPending}
        className="mt-1 min-h-9 underline underline-offset-4"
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
        <button type="button" onClick={saveNow} className="min-h-9 underline underline-offset-4">
          Try again
        </button>
      </p>
    );
  }
  return <p className="text-muted">{SAVE_LABELS[saveStatus]}</p>;
}
