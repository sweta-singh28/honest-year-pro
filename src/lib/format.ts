import type { Entry } from "./types";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const LONG_MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
const COMPACT_NUMBER = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 0 });
const WHOLE_NUMBER = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** "4 Mar" for a full date, "Mar" when only the month is known. */
export function formatDate(date: string | null): string {
  if (!date) return "undated";
  const isMonthOnly = date.length === 7;
  return (isMonthOnly ? MONTH : DAY).format(new Date(isMonthOnly ? `${date}-01` : date));
}

export function formatMonth(month: string): string {
  return MONTH.format(new Date(`${month}-01`));
}

export function formatNumber(value: number): string {
  return WHOLE_NUMBER.format(value);
}

export function formatLongMonth(month: string): string {
  return LONG_MONTH.format(new Date(`${month}-01`));
}

/** Short enough to sit on a chart bar, such as "18K". */
export function formatCompact(value: number): string {
  return COMPACT_NUMBER.format(value);
}

const LABELLED_CELL = /^[^:]{1,40}: /;
/** Column names that add nothing once the value is on screen. */
const OBVIOUS_LABEL = /^(category|description|item|details|merchant|notes?|title|task): /i;
const AMOUNT_LABEL = /^(amount|cost|price|total|spent): [\d.,\s]+$/i;

/** A table row is kept as "Category: Health; Description: Gym; Amount: 1800". People only need "Health, Gym". */
export function formatEntryText({ text, amount }: Pick<Entry, "text" | "amount">): string {
  const cells = text.split("; ");
  const isTableRow = cells.length > 1 && cells.every((cell) => LABELLED_CELL.test(cell));
  if (!isTableRow) return text;
  return cells
    .filter((cell) => amount === null || !AMOUNT_LABEL.test(cell))
    .map((cell) => cell.replace(OBVIOUS_LABEL, ""))
    .join(", ");
}
