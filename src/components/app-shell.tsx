"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useAccount } from "@/state/account-context";
import { useYear } from "@/state/year-context";
import { AskChat } from "./ask-chat";
import { EmptyView } from "./empty-view";
import { EventTab } from "./event-tab";
import { ACCOUNT, NAV_ITEMS, START } from "./nav-items";
import { SavedYearChoice } from "./saved-year-choice";
import { SiteHeader } from "./site-header";

export function AppShell({ children }: { children: ReactNode }) {
  const { state, isReady } = useYear();
  const { account } = useAccount();
  const pathname = usePathname();
  const mainRef = useFocusOnNavigation(pathname);
  const current = NAV_ITEMS.find((item) => item.href === pathname);
  // The sign-in page has one job, so the bar stays away until it is done.
  const hasHeader = pathname !== ACCOUNT || account !== null;
  const needsYear = current !== undefined && pathname !== START && state.entries.length === 0;

  return (
    <>
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:m-3 focus:rounded-full focus:bg-ink focus:px-6 focus:py-3 focus:text-surface"
      >
        Skip to content
      </button>
      {hasHeader && <SiteHeader pathname={pathname} />}
      <main ref={mainRef} tabIndex={-1} className="mx-auto max-w-[89rem] px-3 pt-4 pb-24 outline-none sm:px-6 lg:px-18">
        <SavedYearChoice />
        <div key={pathname} className="animate-enter">
          {needsYear ? isReady && <EmptyView pageName={current.label} /> : children}
        </div>
      </main>
      <div className="lg:fixed lg:top-1/2 lg:right-0 lg:z-10 lg:flex lg:-translate-y-1/2 lg:flex-col lg:items-end lg:gap-3">
        <AskChat />
        <EventTab />
      </div>
    </>
  );
}

/** Moves focus with the page, so keyboard and screen-reader users start at the new content. */
function useFocusOnNavigation(pathname: string) {
  const mainRef = useRef<HTMLElement>(null);
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);
  return mainRef;
}
