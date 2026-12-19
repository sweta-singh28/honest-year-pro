import Papa from "papaparse";
import { LIMITS } from "../types";
import { readLeadingDate } from "./dates";
import type { DraftEntry, ParseOutcome } from "./index";

const COLUMN_PATTERNS = {
  date: /\b(date|day|when|start|month|timestamp)\b/i,
  minutes: /\b(minutes|mins?)\b/i,
  hours: /\b(hours|hrs?|duration|time spent)\b/i,
  amount: /\b(amount|cost|price|spend|spent|total|debit|value)\b/i,
} as const;

/** Returns the position of the first matching column, or -1, which reads as an empty cell. */
function findColumn(headers: string[], pattern: RegExp, skipped = -1): number {
  // Underscores count as word characters, so "start_date" needs spacing out first.
  return headers.findIndex((header, index) => index !== skipped && pattern.test(header.replace(/[_-]+/g, " ")));
}

/** Reads the first number in "₹1,250.50", "Rs. 500/-" or "(300)". Signs are ignored. */
export function readNumber(value: string | undefined): number | null {
  const match = /\d[\d,]*(?:\.\d+)?/.exec(value ?? "");
  return match ? Number(match[0].replaceAll(",", "")) : null;
}

/** Reads "1:30" as an hour and a half, and plain numbers in the column's own unit. */
function readHours(value: string | undefined, unitsPerHour: number): number | null {
  const clock = /^\s*(\d+):(\d{2})(?::\d{2})?\s*$/.exec(value ?? "");
  if (clock) return Number(clock[1]) + Number(clock[2]) / 60;
  const amount = readNumber(value);
  return amount === null ? null : amount / unitsPerHour;
}

/**
 * Reads a table whose first row names the columns. A money column makes every row
 * an expense; otherwise the rows are activities.
 */
export function parseRows([headerRow = [], ...rows]: string[][]): ParseOutcome {
  const headers = headerRow.map((header) => header.trim());
  const dateColumn = findColumn(headers, COLUMN_PATTERNS.date);
  const minutesColumn = findColumn(headers, COLUMN_PATTERNS.minutes);
  const hasMinutes = minutesColumn >= 0;
  const timeColumn = hasMinutes ? minutesColumn : findColumn(headers, COLUMN_PATTERNS.hours);
  // "Total hours" is time, not money, so the time column is ruled out first.
  const amountColumn = findColumn(headers, COLUMN_PATTERNS.amount, timeColumn);
  const kind = amountColumn >= 0 ? "expense" : "activity";

  const entries: DraftEntry[] = [];
  for (const row of rows) {
    const text = headers
      .map((header, index) => ({ header, value: row[index]?.trim(), index }))
      .filter(({ value, index }) => value && index !== dateColumn)
      .map(({ header, value }) => (header ? `${header}: ${value}` : value))
      .join("; ")
      .slice(0, LIMITS.entryText);
    if (!text) continue;

    entries.push({
      date: readLeadingDate(row[dateColumn]?.trim() ?? "")?.date ?? null,
      kind,
      text,
      amount: readNumber(row[amountColumn]),
      hours: readHours(row[timeColumn], hasMinutes ? 60 : 1),
    });
  }

  const warnings = dateColumn >= 0 ? [] : ["No date column found, so these rows can't be placed in a month."];
  return { entries, warnings };
}

/** Reads any CSV with a header row. */
export function parseCsv(content: string): ParseOutcome {
  return parseRows(Papa.parse<string[]>(content.trim(), { skipEmptyLines: "greedy" }).data);
}
