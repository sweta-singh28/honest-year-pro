"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useYear } from "@/state/year-context";
import { EmptyView } from "./empty-view";
import { NAV_ITEMS, START } from "./nav-items";
import { SavedYearChoice } from "./saved-year-choice";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

/** A grey frame with the menu on it, and one white panel that holds the page. */
export function AppShell({ children }: { children: ReactNode }) {
  const { state, isReady } = useYear();
  const pathname = usePathname();
  const mainRef = useFocusOnNavigation(pathname);
  const current = NAV_ITEMS.find((item) => item.href === pathname);
  const needsYear = current !== undefined && pathname !== START && state.entries.length === 0;

  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr]">
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:m-3 focus:rounded-3xl focus:bg-ink focus:px-6 focus:py-3 focus:text-surface"
      >
        Skip to content
      </button>
      <Sidebar pathname={pathname} />
      <div className="min-w-0 max-lg:mx-2 max-lg:mb-2 lg:my-3 lg:mr-3">
        <div className="min-h-[calc(100dvh-1.5rem)] rounded-3xl border border-line bg-surface">
          <TopBar pathname={pathname} />
          <main ref={mainRef} tabIndex={-1} className="mx-auto max-w-400 px-4 py-6 outline-none sm:px-8 sm:py-8">
            <SavedYearChoice />
            <div key={pathname} className="animate-enter">
              {needsYear ? isReady && <EmptyView pageName={current.label} /> : children}
            </div>
          </main>
        </div>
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
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);
  return mainRef;
}
