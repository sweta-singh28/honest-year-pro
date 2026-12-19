import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount } from "@/state/account-context";
import { useYear } from "@/state/year-context";
import { AskField } from "./ask-field";
import { ACCOUNT, ASK } from "./nav-items";
import { ButtonLink } from "./ui";

/** A question can be asked from any page. The answer opens on the Ask page, which has a larger box of its own. */
export function TopBar({ pathname }: { pathname: string }) {
  const { state } = useYear();
  const { isAvailable, account } = useAccount();
  const router = useRouter();
  const hasYear = state.entries.length > 0;
  const canAsk = hasYear && pathname !== ASK;
  const canSignIn = isAvailable && !account && pathname !== ACCOUNT;
  if (!hasYear && !account && !canSignIn) return null;

  return (
    <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 sm:px-8">
      {canAsk && (
        <div className="w-full max-w-xl max-sm:order-last sm:flex-1">
          <AskField label={`Ask anything about ${state.profile.year}`} onAsk={() => router.push(ASK)} />
        </div>
      )}
      <div className="ml-auto flex items-center gap-4">
        {hasYear && <SaveStatus />}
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
        <CircleUserRound aria-hidden="true" />
        Sign in
      </ButtonLink>
    );
  }
  return (
    <Link
      href={ACCOUNT}
      aria-label={`Account, ${account.email}`}
      aria-current={isCurrent ? "page" : undefined}
      className="flex size-10 items-center justify-center rounded-full bg-accent text-lg font-medium uppercase hover:bg-accent-strong"
    >
      {account.email.charAt(0)}
    </Link>
  );
}

const SAVE_LABELS = { saving: "Saving", saved: "Saved to your account" } as const;

/** Where the year is kept right now. A failed save stays visible on every page until it works. */
function SaveStatus() {
  const { account, conflict, saveStatus, saveNow } = useAccount();

  if (!account) return <p className="text-sm text-muted">Kept in this tab only</p>;
  if (conflict) return <p className="text-sm text-warn">Not saved yet</p>;
  if (saveStatus === "failed") {
    return (
      <p role="alert" className="text-sm text-danger">
        Not saved.{" "}
        <button type="button" onClick={saveNow} className="min-h-9 underline underline-offset-4">
          Try again
        </button>
      </p>
    );
  }
  return <p className="text-sm text-muted">{SAVE_LABELS[saveStatus]}</p>;
}
