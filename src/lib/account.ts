import { z } from "zod";
import type { Story } from "./types";

export const MIN_PASSWORD_LENGTH = 8;

export const credentialsSchema = z.object({
  email: z.string().trim().pipe(z.email("Enter a full email address, like name@example.com.")),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Use a password with at least ${MIN_PASSWORD_LENGTH} characters.`)
    .max(72, "Use a password with 72 characters or fewer."),
});

export type Credentials = z.infer<typeof credentialsSchema>;

export interface Account {
  id: string;
  email: string;
}

export interface SavedYear {
  /** Checked on the way in, and upgraded by the browser when it is opened. */
  state: unknown;
  savedAt: string;
}

/** Everything the browser needs to know about who is signed in and what they have stored. */
export interface AccountSnapshot {
  /** False when this site runs without a database, so only guest mode works. */
  isAvailable: boolean;
  account: Account | null;
  saved: SavedYear | null;
  sharedStoryId: string | null;
}

export interface SaveResult {
  savedAt: string;
  /** False when the story no longer matches the entries, which also turns off its public link. */
  canStayShared: boolean;
}

export interface PublicStory {
  year: number;
  story: Pick<Story, "title" | "opening" | "closing"> & { chapters: { heading: string; body: string }[] };
}
