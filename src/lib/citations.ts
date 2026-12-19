import { gradeEvidence, weakerOf } from "./evidence";
import type { Entry, Strength } from "./types";

export type EntryIndex = ReadonlyMap<string, Entry>;

export function indexEntries(entries: Entry[]): EntryIndex {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

/** Drops duplicate and invented IDs, so the model can only cite entries that exist. */
export function validIds(ids: string[], index: EntryIndex): string[] {
  return [...new Set(ids)].filter((id) => index.has(id));
}

/** Combines the model's own confidence with the evidence count; the weaker one wins. */
export function assess(
  ids: string[],
  claimed: Strength,
  index: EntryIndex,
): { strength: Strength; strengthReason: string } {
  const cited = ids.flatMap((id) => index.get(id) ?? []);
  const { strength, reason } = gradeEvidence(cited);
  return { strength: weakerOf(strength, claimed), strengthReason: reason };
}

const ID_LIST = String.raw`[ENI]\d{1,5}(?:(?:\s*,)?\s*(?:,|;|-|\u2013|and|to)\s*[ENI]?\d{1,5})*`;
/** Record IDs inside a sentence: in brackets, such as " [E1, E4]", or after a noun, such as "your note N12". */
const BRACKETED_IDS = new RegExp(String.raw`\s*[[(](?:records?\s+)?${ID_LIST}[\])]`, "gi");
const NAMED_IDS = new RegExp(String.raw`\b(records?|entry|entries|notes?|insights?)\s+${ID_LIST}\b`, "gi");

/**
 * Takes record IDs out of every sentence in a reply. They mean nothing to a reader,
 * and the interface already links each claim to its entries. Lists of plain IDs are kept.
 */
export function withoutInlineIds<T>(reply: T): T {
  if (typeof reply === "string") return reply.replace(BRACKETED_IDS, "").replace(NAMED_IDS, "$1") as T;
  if (Array.isArray(reply)) return reply.map(withoutInlineIds) as T;
  if (reply !== null && typeof reply === "object") {
    return Object.fromEntries(Object.entries(reply).map(([key, value]) => [key, withoutInlineIds(value)])) as T;
  }
  return reply;
}
