import { useState } from "react";
import { assignIds, type ParseOutcome } from "@/lib/parse";
import type { Entry } from "@/lib/types";
import { readFile } from "./read-file";
import { useYear } from "./year-context";

interface FileResult extends ParseOutcome {
  name: string;
  /** Why the file couldn't be read, or null if it was. */
  failure: string | null;
}

/** Never rejects, so one bad file can't stop the others. */
async function tryToRead(file: File): Promise<FileResult> {
  try {
    return { name: file.name, failure: null, ...(await readFile(file)) };
  } catch (failure) {
    return { name: file.name, failure: (failure as Error).message, entries: [], warnings: [] };
  }
}

function describeResult({ name, entries, warnings }: FileResult): string[] {
  return [`${name}: ${entries.length} ${entries.length === 1 ? "entry" : "entries"} found.`, ...warnings];
}

/** Turns files into entries and reports what was found in each one. */
export function useImport() {
  const { getState, dispatch } = useYear();
  const [messages, setMessages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const addFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setMessages([]);
    setError(null);
    setIsReading(true);
    const results = await Promise.all(files.map(tryToRead));

    // Entries may have changed while the files were read, so IDs continue from the latest ones.
    const existing = getState().entries;
    const added: Entry[] = [];
    for (const { name, entries } of results) {
      added.push(...assignIds(entries, name, [...existing, ...added]));
    }
    if (added.length > 0) dispatch({ type: "entriesAdded", entries: added });

    const read = results.filter(({ failure }) => failure === null);
    const failed = results.filter(({ failure }) => failure !== null);
    const problems = failed.map(({ name, failure }) => `${name}: ${failure}`).join(" ");
    const nothingFound = "No entries found. Check that the file has dated text or rows and try again.";
    setMessages(read.flatMap(describeResult));
    setError(problems || (added.length > 0 ? null : nothingFound));
    setIsReading(false);
  };

  return { addFiles, isReading, messages, error };
}
