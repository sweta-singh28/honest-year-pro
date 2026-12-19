import { parseRows } from "./csv";
import type { ParseOutcome } from "./index";

export type Cell = string | number | boolean | Date | null;

export interface Sheet {
  sheet: string;
  data: Cell[][];
}

/** Excel dates arrive as midnight UTC, so reading them in UTC keeps the day the user typed. */
function dateText(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  const iso = date.toISOString();
  // A time without a day, such as a duration of 1:30, arrives on Excel's first day in 1899 or 1904.
  return date.getUTCFullYear() <= 1904 ? iso.slice(11, 16) : iso.slice(0, 10);
}

function cellText(cell: Cell): string {
  return cell instanceof Date ? dateText(cell) : String(cell ?? "").trim();
}

/** Drops blank rows and any title above the table, so the first row left names the columns. */
function toTable(data: Cell[][]): string[][] {
  const rows = data.map((row) => row.map(cellText)).filter((row) => row.some(Boolean));
  const headerIndex = rows.findIndex((row) => row.filter(Boolean).length > 1);
  return rows.slice(Math.max(0, headerIndex));
}

/** Reads every sheet that has rows below its header. */
export function parseSheets(sheets: Sheet[]): ParseOutcome {
  const outcomes = sheets
    .map(({ sheet, data }) => ({ sheet, table: toTable(data) }))
    .filter(({ table }) => table.length > 1)
    .map(({ sheet, table }) => ({ sheet, ...parseRows(table) }));
  return {
    entries: outcomes.flatMap(({ entries }) => entries),
    warnings: outcomes.flatMap(({ sheet, warnings }) => warnings.map((warning) => `Sheet "${sheet}": ${warning}`)),
  };
}
