import type { Entry, EntryKind } from "../types";
import { parseCsv } from "./csv";
import { parseIcs } from "./ics";
import { parseText } from "./text";

/** An entry before it has an ID, a source or a privacy setting. */
export type DraftEntry = Pick<Entry, "date" | "kind" | "text" | "amount" | "hours">;

export interface ParseOutcome {
  entries: DraftEntry[];
  warnings: string[];
}

/** Files the browser can read by itself. */
export const LOCAL_EXTENSIONS = [".md", ".txt", ".csv", ".ics", ".docx", ".xlsx"] as const;
/** Files only Gemini can read, so adding one sends it to the server. */
export const AI_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png", ".webp"] as const;
export const SUPPORTED_EXTENSIONS = [...LOCAL_EXTENSIONS, ...AI_EXTENSIONS] as const;
const PROJECT_FILE = /project|log|retro|sprint|standup/i;

/** Returns ".pdf" for "Scan.PDF". */
export function extensionOf(fileName: string): string {
  return fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
}

function guessTextKind(fileName: string): EntryKind {
  return PROJECT_FILE.test(fileName) ? "project" : "journal";
}

/** Turns the text of one file into dated entries. Word files arrive here as plain text. */
export function parseFile(fileName: string, content: string): ParseOutcome {
  switch (extensionOf(fileName)) {
    case ".csv":
      return parseCsv(content);
    case ".ics":
      return parseIcs(content);
    case ".md":
    case ".txt":
    case ".docx":
      return { entries: parseText(content, guessTextKind(fileName)), warnings: [] };
    default:
      return { entries: [], warnings: [`${fileName} isn't supported. Use ${SUPPORTED_EXTENSIONS.join(", ")}.`] };
  }
}

/** Gives drafts stable IDs that continue from the entries already loaded. */
export function assignIds(drafts: DraftEntry[], source: string, existing: Entry[]): Entry[] {
  const highest = existing.reduce((max, entry) => Math.max(max, Number(entry.id.slice(1))), 0);
  return drafts.map((draft, index) => ({
    ...draft,
    id: `E${highest + index + 1}`,
    source: source.slice(0, 120),
    visibility: "shareable",
  }));
}
