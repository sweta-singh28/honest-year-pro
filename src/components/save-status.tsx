import { useAccount } from "@/state/account-context";

/** Says whether the year is safe in the account. A failed save stays visible on every page until it works. */
export function SaveStatus() {
  const { account, conflict, saveStatus, saveNow } = useAccount();

  if (!account) return null;
  if (conflict) return <p className="text-sm text-highlight">Not saved yet</p>;
  if (saveStatus === "failed") {
    return (
      <p role="alert" className="text-sm text-highlight">
        Not saved.{" "}
        <button type="button" onClick={saveNow} className="min-h-9 underline underline-offset-4">
          Try again
        </button>
      </p>
    );
  }
  return <p className="text-sm text-surface/75">{saveStatus === "saving" ? "Saving" : "Saved"}</p>;
}
