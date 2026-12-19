"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useGuide } from "@/state/use-guide";
import { useYear } from "@/state/year-context";
import { EmptyView } from "./empty-view";
import { Guide } from "./guide";
import { NAV_ITEMS, START } from "./nav-items";
import { SavedYearChoice } from "./saved-year-choice";
import { SiteHeader } from "./site-header";

export function AppShell({ children }: { children: ReactNode }) {
  const { state, isReady } = useYear();
  const { isOpen: isGuideOpen } = useGuide();
  const pathname = usePathname();
  const mainRef = useFocusOnNavigation(pathname);
  const current = NAV_ITEMS.find((item) => item.href === pathname);
  const needsYear = current !== undefined && pathname !== START && state.entries.length === 0;

  return (
    // With the guide beside it, the page may grow by the guide's width, so it only gets narrower when it has to.
    <div className={isGuideOpen ? "[--page:80rem] xl:[--page:97rem]" : "[--page:80rem]"}>
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:m-3 focus:rounded-full focus:bg-ink focus:px-6 focus:py-3 focus:text-surface"
      >
        Skip to content
      </button>
      <SiteHeader pathname={pathname} />
      <div className="mx-auto flex max-w-[calc(var(--page)+3rem)] px-3 pt-4 pb-12 sm:px-6">
        <main ref={mainRef} tabIndex={-1} className="min-w-0 grow outline-none">
          <SavedYearChoice />
          <div key={pathname} className="animate-enter">
            {needsYear ? isReady && <EmptyView pageName={current.label} /> : children}
          </div>
        </main>
        <Guide pathname={pathname} />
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
