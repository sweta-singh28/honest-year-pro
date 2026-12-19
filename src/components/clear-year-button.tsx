import { useAccount } from "@/state/account-context";
import { useTask } from "@/state/use-request";
import { Button, ErrorMessage } from "./ui";

export function ClearYearButton() {
  const { account, clearYear } = useAccount();
  const { run, isPending, error } = useTask();

  const clearEverything = () => {
    const alsoSaved = account ? " Your saved year and story link are deleted too." : "";
    if (!window.confirm(`Remove all entries, insights, answers, your plan and your story?${alsoSaved}`)) return;
    void run(clearYear);
  };

  return (
    <>
      <Button variant="secondary" onClick={clearEverything} isBusy={isPending}>
        Clear everything
      </Button>
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}
