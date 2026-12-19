import { formatDate, formatEntryText, formatNumber } from "@/lib/format";
import type { Entry, Visibility } from "@/lib/types";
import { KIND_STYLES } from "./kinds";

const VISIBILITY_STYLES: Record<Visibility, { label: string; className: string }> = {
  shareable: { label: "Shareable", className: "border-transparent bg-tonal" },
  private: { label: "Private", className: "border-transparent bg-expense/12 font-medium" },
  excluded: { label: "Hidden from AI", className: "border-ink font-medium" },
};

interface EntryRowProps {
  entry: Entry;
  hasPrivateWord: boolean;
  onVisibilityChange: (visibility: Visibility) => void;
}

export function EntryRow({ entry, hasPrivateWord, onVisibilityChange }: EntryRowProps) {
  const { label, Icon, tone } = KIND_STYLES[entry.kind];
  const measures = [
    entry.hours !== null && `${entry.hours} h`,
    entry.amount !== null && `${formatNumber(entry.amount)} spent`,
  ].filter(Boolean);

  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 gap-y-2 py-3 lg:grid-cols-[2.25rem_4rem_minmax(0,1fr)_7rem_10.5rem]">
      <span className={`flex size-9 items-center justify-center rounded-2xl ${tone.wash} ${tone.text}`}>
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </span>
      <p className="pt-2 text-sm font-medium tabular-nums">{formatDate(entry.date)}</p>
      <div className="col-start-2 lg:col-start-auto lg:pt-1.5">
        <p className="wrap-break-word">{formatEntryText(entry)}</p>
        <p className="mt-0.5 text-sm wrap-break-word text-muted">
          {label}, {entry.source}
        </p>
        {hasPrivateWord && <p className="mt-0.5 text-sm font-medium text-warn">Left out of your story: private word</p>}
      </div>
      <p className="col-start-2 text-sm tabular-nums empty:max-lg:hidden lg:col-start-auto lg:pt-2 lg:text-right">
        {measures.join(", ")}
      </p>
      <select
        aria-label={`Privacy for ${formatDate(entry.date)}: ${entry.text.slice(0, 40)}`}
        className={`field col-start-2 min-h-11 w-42 self-start rounded-full text-sm lg:col-start-auto lg:w-full ${VISIBILITY_STYLES[entry.visibility].className}`}
        value={entry.visibility}
        onChange={(event) => onVisibilityChange(event.target.value as Visibility)}
      >
        {Object.entries(VISIBILITY_STYLES).map(([value, option]) => (
          <option key={value} value={value}>
            {option.label}
          </option>
        ))}
      </select>
    </li>
  );
}
