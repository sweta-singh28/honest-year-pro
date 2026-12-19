import { z } from "zod";
import type { PublicStory, SaveResult } from "@/lib/account";
import { isStoryCurrent, parsePrivateTerms, withholdPrivateTerms } from "@/lib/privacy";
import type { YearState } from "@/state/year-state";
import { requireAccount } from "./accounts";
import { PublicError } from "./errors";
import { publicStorySchema, yearStateSchema } from "./saved-state";
import { createPublicDatabase, isDatabaseConfigured } from "./supabase";

function assertStored(error: { code: string } | null, message: string): void {
  if (!error) return;
  console.error("Database error", { code: error.code });
  throw new PublicError(502, message);
}

/** Saves the year. If its story is out of date, the public link is turned off first. */
export async function saveYear({ state }: { state: YearState }): Promise<SaveResult> {
  const { database, account } = await requireAccount();
  const canStayShared = isStoryCurrent(state);
  if (!canStayShared) await stopSharing();

  const savedAt = new Date().toISOString();
  const { error } = await database
    .from("saved_years")
    .upsert({ user_id: account.id, state, saved_at: savedAt }, { onConflict: "user_id" });
  assertStored(error, "Your year couldn't be saved. Please try again.");
  return { savedAt, canStayShared };
}

export async function deleteYear(): Promise<{ isDeleted: true }> {
  const { database, account } = await requireAccount();
  await stopSharing();
  const { error } = await database.from("saved_years").delete().eq("user_id", account.id);
  assertStored(error, "Your saved year couldn't be deleted. Please try again.");
  return { isDeleted: true };
}

/**
 * Publishes the saved story, never one sent by the browser. Private words are
 * checked again here, and entry IDs are left out.
 */
export async function shareStory(): Promise<{ sharedStoryId: string }> {
  const { database, account } = await requireAccount();
  const saved = await database.from("saved_years").select("state").eq("user_id", account.id).maybeSingle();
  assertStored(saved.error, "Your story couldn't be opened. Please try again.");

  const state = yearStateSchema.safeParse(saved.data?.state);
  if (!state.success || !state.data.story || !isStoryCurrent(state.data)) {
    throw new PublicError(409, "Your entries or privacy choices changed. Write the story again before sharing it.");
  }

  const { story } = withholdPrivateTerms(state.data.story.story, parsePrivateTerms(state.data.privateTerms));
  const { data, error } = await database
    .from("shared_stories")
    .upsert(
      {
        user_id: account.id,
        year: state.data.profile.year,
        story: publicStorySchema.parse(story),
        shared_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    )
    .select("id")
    .single();
  assertStored(error, "The link couldn't be created. Please try again.");
  return { sharedStoryId: data!.id };
}

export async function stopSharing(): Promise<{ sharedStoryId: null }> {
  const { database, account } = await requireAccount();
  const { error } = await database.from("shared_stories").delete().eq("user_id", account.id);
  assertStored(error, "The link couldn't be turned off. Please try again.");
  return { sharedStoryId: null };
}

/** Finds the story behind a public link, or null when the link is wrong or was turned off. */
export async function findSharedStory(linkId: string): Promise<PublicStory | null> {
  if (!isDatabaseConfigured() || !z.uuid().safeParse(linkId).success) return null;
  const { data, error } = await createPublicDatabase().rpc("shared_story", { link_id: linkId }).maybeSingle();
  assertStored(error, "The story couldn't be opened.");
  const found = z.object({ year: z.number(), story: publicStorySchema }).safeParse(data);
  return found.success ? found.data : null;
}
