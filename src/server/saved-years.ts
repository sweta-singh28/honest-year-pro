import { z } from "zod";
import type { PublicStory, SaveResult } from "@/lib/account";
import { isStoryCurrent, parsePrivateTerms, withholdPrivateTerms } from "@/lib/privacy";
import type { YearState } from "@/state/year-state";
import { requireAccount } from "./accounts";
import { isDatabaseConfigured, openDatabase, runQuery, type Database } from "./database";
import { PublicError } from "./errors";
import { publicStorySchema, yearStateSchema } from "./saved-state";

const deleteStory = (database: Database, userId: string) =>
  database.prepare("delete from shared_stories where user_id = ?").bind(userId);

/** Saves the year. If its story is out of date, the public link is turned off in the same step. */
export async function saveYear({ state }: { state: YearState }): Promise<SaveResult> {
  const { database, account } = await requireAccount();
  const canStayShared = isStoryCurrent(state);
  const savedAt = new Date().toISOString();
  const save = database
    .prepare(
      "insert into saved_years (user_id, state, saved_at) values (?, ?, ?) on conflict (user_id) do update set state = excluded.state, saved_at = excluded.saved_at",
    )
    .bind(account.id, JSON.stringify(state), savedAt);
  await runQuery(
    database.batch(canStayShared ? [save] : [deleteStory(database, account.id), save]),
    "Your year couldn't be saved. Please try again.",
  );
  return { savedAt, canStayShared };
}

export async function deleteYear(): Promise<{ isDeleted: true }> {
  const { database, account } = await requireAccount();
  await runQuery(
    database.batch([
      deleteStory(database, account.id),
      database.prepare("delete from saved_years where user_id = ?").bind(account.id),
    ]),
    "Your saved year couldn't be deleted. Please try again.",
  );
  return { isDeleted: true };
}

/**
 * Publishes the saved story, never one sent by the browser. Private words are
 * checked again here, and entry IDs are left out.
 */
export async function shareStory(): Promise<{ sharedStoryId: string }> {
  const { database, account } = await requireAccount();
  const saved = await runQuery(
    database.prepare("select state from saved_years where user_id = ?").bind(account.id).first<{ state: string }>(),
    "Your story couldn't be opened. Please try again.",
  );
  const state = yearStateSchema.safeParse(saved && JSON.parse(saved.state));
  if (!state.success || !state.data.story || !isStoryCurrent(state.data)) {
    throw new PublicError(409, "Your entries or privacy choices changed. Write the story again before sharing it.");
  }

  const { story } = withholdPrivateTerms(state.data.story.story, parsePrivateTerms(state.data.privateTerms));
  const shared = await runQuery(
    database
      .prepare(
        "insert into shared_stories (id, user_id, year, story, shared_at) values (?, ?, ?, ?, ?) on conflict (user_id) do update set year = excluded.year, story = excluded.story, shared_at = excluded.shared_at returning id",
      )
      .bind(
        crypto.randomUUID(),
        account.id,
        state.data.profile.year,
        JSON.stringify(publicStorySchema.parse(story)),
        new Date().toISOString(),
      )
      .first<{ id: string }>(),
    "The link couldn't be created. Please try again.",
  );
  return { sharedStoryId: shared!.id };
}

export async function stopSharing(): Promise<{ sharedStoryId: null }> {
  const { database, account } = await requireAccount();
  await runQuery(deleteStory(database, account.id).run(), "The link couldn't be turned off. Please try again.");
  return { sharedStoryId: null };
}

/** Finds the story behind a public link, or null when the link is wrong or was turned off. */
export async function findSharedStory(linkId: string): Promise<PublicStory | null> {
  if (!isDatabaseConfigured() || !z.uuid().safeParse(linkId).success) return null;
  const row = await runQuery(
    openDatabase()
      .prepare("select year, story from shared_stories where id = ?")
      .bind(linkId)
      .first<{ year: number; story: string }>(),
    "The story couldn't be opened.",
  );
  return row && { year: row.year, story: publicStorySchema.parse(JSON.parse(row.story)) };
}
