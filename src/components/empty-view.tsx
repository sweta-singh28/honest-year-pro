import { useImport } from "@/state/use-import";
import { Button, ButtonLink, ErrorMessage, PageHeader } from "./ui";

/** Shown on every page until there is a year to work with, so no page is a dead end. */
export function EmptyView({ pageName }: { pageName: string }) {
  const { loadSample, isReading, error } = useImport();

  return (
    <div className="rounded-card bg-accent px-6 py-12 sm:px-12 sm:py-20">
      <PageHeader title={`${pageName} needs a year first`} isOnYellow>
        Add your own files, or open the sample: the fictional 2026 of Asha, a product designer in Pune.
      </PageHeader>
      <div className="flex flex-wrap gap-3">
        <Button variant="strong" onClick={loadSample} isBusy={isReading}>
          Load sample year
        </Button>
        <ButtonLink href="/" variant="secondary">
          Add my own year
        </ButtonLink>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
