import type { z } from "zod";
import { AI_FILE, type AiFile } from "@/lib/ai-file";
import type { DraftEntry, ParseOutcome } from "@/lib/parse";
import { readLeadingDate } from "@/lib/parse/dates";
import { LIMITS } from "@/lib/types";
import { generateStructured } from "./gemini";
import { filePrompt } from "./prompts";
import { replies } from "./schemas";

type FileRecord = z.infer<typeof replies.file>["records"][number];

/** Turns Gemini's copy of a file into entries the rest of the app can trust. */
export function toDrafts(records: FileRecord[]): DraftEntry[] {
  return records
    .map(({ date, kind, text, amount, hours }) => ({
      date: readLeadingDate(date?.trim() ?? "")?.date ?? null,
      kind,
      text: text.replace(/\s+/g, " ").trim().slice(0, LIMITS.entryText),
      // Signs are ignored, as they are in CSV files.
      amount: amount === null ? null : Math.abs(amount),
      hours: hours !== null && hours >= 0 ? hours : null,
    }))
    .filter((draft) => draft.text);
}

/** Reads a PDF or photo with Gemini. */
export async function readFileWithAi(file: AiFile): Promise<ParseOutcome> {
  const { records } = await generateStructured(filePrompt(file), replies.file);
  const warnings =
    records.length >= AI_FILE.maxEntries
      ? [`At most ${AI_FILE.maxEntries} entries are read from one PDF or photo. If any are missing, split the file.`]
      : [];
  return { entries: toDrafts(records.slice(0, AI_FILE.maxEntries)), warnings };
}
