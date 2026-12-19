import { useImport } from "@/state/use-import";
import { NAV_ITEMS } from "./nav-items";
import { Button, ButtonLink, ErrorMessage } from "./ui";

/** Shown on every page until there is a year to work with, so no page is a dead end. */
export function EmptyView({ pageName }: { pageName: string }) {
  const { loadSample, isReading, error } = useImport();
  const Icon = NAV_ITEMS.find((item) => item.label === pageName)?.Icon;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-16 text-center sm:py-24">
      {Icon && (
        <span className="flex size-16 items-center justify-center rounded-3xl bg-accent">
          <Icon aria-hidden="true" className="size-8" strokeWidth={1.5} />
        </span>
      )}
      <h1 className="mt-6 text-3xl font-medium tracking-tight">{pageName} needs a year first</h1>
      <p className="mt-2 mb-6 text-muted">
        Add your own files, or open the sample: the fictional 2026 of Asha, a product designer in Pune.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={loadSample} isBusy={isReading}>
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
