import { AI_EXTENSIONS, extensionOf, parseFile, type ParseOutcome } from "@/lib/parse";
import { parseSheets } from "@/lib/parse/excel";
import { readExcel, readWord } from "@/lib/parse/office";
import { readWithAi } from "./ai-file";

const MAX_LOCAL_BYTES = 2_000_000;

/** Replaces a library's technical error with advice the user can act on. */
async function openOffice<T>(reading: Promise<T>, app: "Word" | "Excel"): Promise<T> {
  try {
    return await reading;
  } catch {
    throw new Error(`This file couldn't be opened. Save it again in ${app}, without a password, and try again.`);
  }
}

/** Reads any supported file. Only PDFs and photos leave the browser. */
export async function readFile(file: File): Promise<ParseOutcome> {
  const extension = extensionOf(file.name);
  if (file.size === 0) throw new Error("This file is empty.");
  if (AI_EXTENSIONS.some((supported) => supported === extension)) return readWithAi(file, extension === ".pdf");
  if (file.size > MAX_LOCAL_BYTES) throw new Error("This file is over 2 MB. Split it into smaller files.");

  switch (extension) {
    case ".docx":
      return parseFile(file.name, await openOffice(readWord(file), "Word"));
    case ".xlsx":
      return parseSheets(await openOffice(readExcel(file), "Excel"));
    default:
      return parseFile(file.name, await file.text());
  }
}
