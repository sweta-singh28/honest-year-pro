import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { useYear } from "@/state/year-context";
import { ACCOUNT, START } from "./nav-items";
import { ErrorMessage } from "./ui";

const MENU_ID = "year-menu";
const ITEM = "flex min-h-11 w-full items-center rounded-2xl px-4 text-left text-sm transition-colors hover:bg-tonal";

/** Whose year is open, where it is kept, and the way to clear it. The browser closes it on Escape or a click outside. */
export function YearMenu() {
  const { profile, entries } = useYear().state;
  const { account, clearYear } = useAccount();
  const { run, isPending, error } = useTask();
  const router = useRouter();
  const owner = profile.name || (profile.subject === "team" ? "Your team" : "Your year");

  const clearEverything = () => {
    const alsoSaved = account ? " Your saved year and story link are deleted too." : "";
    if (!window.confirm(`Remove all entries, insights, answers, your plan and your story?${alsoSaved}`)) return;
    void run(async () => {
      await clearYear();
      router.push(START);
    });
  };

  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label={`${owner}, menu`}
        className="flex size-11 items-center justify-center rounded-full bg-linear-135 from-[#a8125f] to-[#43107a] font-medium text-surface uppercase transition-transform hover:scale-105"
      >
        {owner.charAt(0)}
      </button>
      <div
        id={MENU_ID}
        popover="auto"
        className="fixed inset-auto top-20 right-3 m-0 w-72 rounded-card bg-surface p-2 text-ink shadow-float open:animate-enter sm:right-6 xl:right-[max(1.5rem,calc(50vw-40rem))]"
      >
        <div className="px-4 pt-3 pb-4">
          <p className="truncate text-lg font-medium">{owner}</p>
          <p className="text-sm text-muted">
            {profile.year}, {entries.length} entries
          </p>
          <p className="mt-2 truncate text-sm text-muted">{account ? account.email : "Kept in this tab only"}</p>
        </div>
        {account && (
          <Link href={ACCOUNT} className={ITEM}>
            Account
          </Link>
        )}
        {entries.length > 0 && (
          <button type="button" onClick={clearEverything} disabled={isPending} className={`${ITEM} text-danger`}>
            Clear everything
          </button>
        )}
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </>
  );
}
