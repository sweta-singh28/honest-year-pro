import { useImport } from "@/state/use-import";
import { CenteredMessage } from "./centered-message";
import { Accent, Button, ButtonLink, ErrorMessage } from "./ui";

/** Shown on every page until there is a year to work with. */
export function EmptyView({ pageName }: { pageName: string }) {
  const { loadSample, isReading, error } = useImport();

  return (
    <CenteredMessage
      title={
        <>
          {pageName} needs a <Accent>year</Accent> first
        </>
      }
      text="Add your own, or open the 2026 of Asha, a fictional designer."
    >
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={loadSample} isBusy={isReading}>
          Load sample year
        </Button>
        <ButtonLink href="/" variant="light">
          Add my own year
        </ButtonLink>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
    </CenteredMessage>
  );
}
