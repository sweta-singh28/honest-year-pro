import { Trash2 } from "lucide-react";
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
  const sources = groupBySource(entries);
  const total = formatNumber(entries.length);

  return (
    <section className="card flex min-w-0 flex-col lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-medium">In your {year}</h2>
        <p className="text-sm text-muted tabular-nums">
          {total} entries, kept in {account ? "your account" : "this tab only"}
        </p>
      </div>
      <div aria-hidden="true" className="my-4 flex h-2.5 gap-1">
        {sources.map(({ name, kind, count }) => (
          <span key={name} className={`rounded-full ${KIND_STYLES[kind].tone.solid}`} style={{ flexGrow: count }} />
        ))}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2">
        {sources.map((source) => (
          <SourceTile key={source.name} source={source} />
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
            <Trash2 aria-hidden="true" />
            Clear everything
          </ConfirmButton>
        </div>
      </div>
    </section>
  );
}

function SourceTile({ source: { name, kind, count } }: { source: Source }) {
  const { label, Icon, tone } = KIND_STYLES[kind];
  return (
    <li className={`relative min-w-0 overflow-hidden rounded-xl p-4 ${tone.wash}`}>
      <Icon
        aria-hidden="true"
        className={`absolute -right-4 -bottom-4 size-24 opacity-15 ${tone.text}`}
        strokeWidth={1.5}
      />
      <IconTile Icon={Icon} tone={tone} isSolid />
      <p className="mt-5 text-3xl font-medium tracking-tight tabular-nums">{formatNumber(count)}</p>
      <p className="font-medium">{label}</p>
      <p className="truncate text-sm text-ink/75">{name}</p>
    </li>
  );
}
