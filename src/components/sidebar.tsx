import { Menu, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { NAV_GROUPS, START, type NavItem } from "./nav-items";
import { Button, ErrorMessage } from "./ui";

export function Sidebar({ pathname }: { pathname: string }) {
  const { state } = useYear();
  // Remembers where the phone menu was opened, so going to another page closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isOpen = menuPath === pathname;

  return (
    <div className="p-3 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:p-4">
      <div className="flex items-center justify-between gap-3">
        <Link href={START} className="rounded-xl px-2 py-2 text-xl font-medium tracking-tight">
          Honest <span className="rounded-md bg-accent px-1.5 py-0.5">Year</span>
        </Link>
        <div className="lg:hidden">
          <Button
            variant="secondary"
            aria-expanded={isOpen}
            aria-controls="main-menu"
            onClick={() => setMenuPath(isOpen ? null : pathname)}
          >
            <Menu aria-hidden="true" />
            Menu
          </Button>
        </div>
      </div>
      <div id="main-menu" className={`${isOpen ? "block" : "hidden"} pt-4 lg:flex lg:flex-1 lg:flex-col`}>
        {state.entries.length > 0 && <YearCard />}
        <nav aria-label="Main">
          {NAV_GROUPS.map(({ title, items }) => (
            <div key={title} className="mt-5">
              <h2 className="px-3 pb-1.5 text-sm text-muted">{title}</h2>
              <ul className="space-y-0.5">
                {items.map((item) => (
                  <NavLink key={item.href} item={item} isCurrent={item.href === pathname} />
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {state.entries.length > 0 && <ClearButton />}
      </div>
    </div>
  );
}

/** Whose year is open, in the place where other tools show the workspace. */
function YearCard() {
  const { profile, entries } = useYear().state;
  const owner = profile.name || (profile.subject === "team" ? "Your team" : "Your year");
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2.5">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-lg font-medium uppercase"
      >
        {owner.charAt(0)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium">{owner}</p>
        <p className="text-sm text-muted">
          {profile.year}, {entries.length} entries
        </p>
      </div>
    </div>
  );
}

function NavLink({ item: { href, label, Icon, count }, isCurrent }: { item: NavItem; isCurrent: boolean }) {
  const { state } = useYear();
  const total = count?.(state) ?? 0;
  return (
    <li>
      <Link
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        className="flex min-h-11 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-tonal aria-[current=page]:bg-accent aria-[current=page]:font-medium"
      >
        <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
        {label}
        {total > 0 && <span className="ml-auto text-sm tabular-nums">{total}</span>}
      </Link>
    </li>
  );
}

function ClearButton() {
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
    <div className="mt-6 lg:mt-auto lg:pt-6">
      <button
        type="button"
        onClick={clearEverything}
        disabled={isPending}
        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-muted transition-colors hover:bg-tonal hover:text-ink"
      >
        <Trash2 aria-hidden="true" className="size-5" strokeWidth={1.75} />
        Clear everything
      </button>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
