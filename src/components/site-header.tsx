import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { APP_NAME } from "@/lib/brand";
import { useAccount } from "@/state/account-context";
import { ACCOUNT, NAV_ITEMS, START } from "./nav-items";
import { OrbitMark } from "./orbit-mark";
import { SaveStatus } from "./save-status";
import { ButtonLink } from "./ui";

/** The floating bar at the top: the logo, every page, and the way into the account. */
export function SiteHeader({ pathname }: { pathname: string }) {
  const { isAvailable, account } = useAccount();
  // Remembers where the phone menu was opened, so going to another page closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isOpen = menuPath === pathname;
  // The sign-in page has one job, so the menu stays away until it is done.
  const hasMenu = pathname !== ACCOUNT || account !== null;

  return (
    <header className="sticky top-0 z-10 px-3 pt-3 sm:px-6 lg:px-18">
      <div className="night mx-auto flex max-w-7xl flex-wrap items-center gap-2 rounded-[1.75rem] p-1.5 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href={START}
          className="flex min-h-11 w-fit items-center gap-2.5 rounded-full pr-3 pl-1.5 text-lg font-medium tracking-tight"
        >
          <OrbitMark />
          {APP_NAME}
        </Link>
        {hasMenu && (
          <>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={isOpen}
              aria-controls="main-menu"
              onClick={() => setMenuPath(isOpen ? null : pathname)}
              className="order-2 flex size-11 items-center justify-center rounded-full bg-surface/12 lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <nav
              id="main-menu"
              aria-label="Main"
              className={`${isOpen ? "max-lg:block" : "max-lg:hidden"} order-3 w-full lg:order-none`}
            >
              <ul className="nav-list flex gap-1 max-lg:flex-col">
                {NAV_ITEMS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} aria-current={href === pathname ? "page" : undefined}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}
        <div className="order-1 ml-auto flex items-center gap-2 lg:order-none lg:col-start-3">
          <SaveStatus />
          {isAvailable && pathname !== ACCOUNT && (
            <ButtonLink href={ACCOUNT} variant="light">
              {account ? "Account" : "Sign in"}
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
