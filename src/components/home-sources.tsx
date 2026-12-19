import { formatNumber } from "@/lib/format";
import type { Entry, EntryKind } from "@/lib/types";
import { useAccount } from "@/state/account-context";
import { ConfirmButton } from "./confirm-button";
import { IconTile } from "./icon-tile";
import { KIND_STYLES } from "./kinds";
import { ButtonLink } from "./ui";

interface Source {
  name: string;
  kind: EntryKind;
  count: number;
}

/** A file holds one kind of record, so its first entry gives the source its colour. */
function groupBySource(entries: Entry[]): Source[] {
  const sources = new Map<string, Source>();
  for (const { source, kind } of entries) {
    const known = sources.get(source);
    sources.set(source, { name: source, kind: known?.kind ?? kind, count: (known?.count ?? 0) + 1 });
  }
  return [...sources.values()];
}

export function HomeSources({ entries, year }: { entries: Entry[]; year: number }) {
  const { account, clearYear } = useAccount();
  const total = formatNumber(entries.length);

  return (
    <section className="card flex min-w-0 flex-col lg:col-span-2">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-medium">In your {year}</h2>
        <p className="text-sm text-muted tabular-nums">
          {total} entries, kept in {account ? "your account" : "this tab only"}
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {groupBySource(entries).map(({ name, kind, count }) => (
          <li key={name} className="flex min-w-0 items-center gap-3 rounded-xl bg-sunken p-3">
            <IconTile Icon={KIND_STYLES[kind].Icon} tone={KIND_STYLES[kind].tone} />
            <div className="min-w-0">
              <p className="truncate font-medium">{name}</p>
              <p className="text-sm text-muted">
                {KIND_STYLES[kind].label}, {formatNumber(count)} {count === 1 ? "entry" : "entries"}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <ButtonLink href="/overview">See your overview</ButtonLink>
        <ButtonLink href="/evidence" variant="secondary">
          Check entries
        </ButtonLink>
        <div className="sm:ml-auto">
          <ConfirmButton
            variant="quiet"
            question={`Clear your ${year}?`}
            detail={`This removes all ${total} entries, your insights, answers, plan and story${account ? ", also from your account" : ""}. You can't undo it.`}
            confirmLabel="Clear it"
            onConfirm={clearYear}
          >
            Clear everything
          </ConfirmButton>
        </div>
      </div>
    </section>
  );
}
