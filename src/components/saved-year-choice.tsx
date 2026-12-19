import { useAccount } from "@/state/account-context";
import { Button, Notice } from "./ui";

/** Asks before either year is replaced, when the account and this tab hold different ones. */
export function SavedYearChoice() {
  const { conflict, openSavedYear, keepThisYear } = useAccount();
  if (!conflict) return null;

  const savedOn = new Date(conflict.savedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="mb-4">
      <Notice>
        <h2 className="text-lg font-medium">Your account already has a saved year</h2>
        <p className="mt-1 mb-4">
          It was saved on {savedOn} and is different from the one in this tab. Which one do you want to keep?
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={openSavedYear}>Open the saved year</Button>
          <Button variant="secondary" onClick={keepThisYear}>
            Keep this one and replace it
          </Button>
        </div>
      </Notice>
    </div>
  );
}
