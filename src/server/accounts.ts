import type { AuthError, SupabaseClient } from "@supabase/supabase-js";
import type { Account, AccountSnapshot, Credentials } from "@/lib/account";
import { PublicError } from "./errors";
import { createVisitorDatabase, isDatabaseConfigured } from "./supabase";

const SIGNED_OUT: AccountSnapshot = { isAvailable: true, account: null, saved: null, sharedStoryId: null };

const AUTH_PROBLEMS: Record<string, { status: number; message: string }> = {
  invalid_credentials: { status: 401, message: "That email and password don't match. Check both and try again." },
  user_already_exists: { status: 409, message: "There's already an account with this email. Sign in instead." },
  email_exists: { status: 409, message: "There's already an account with this email. Sign in instead." },
  email_address_invalid: { status: 400, message: "That email address can't be used. Try another one." },
  email_not_confirmed: { status: 403, message: "Open the link we emailed you first, then sign in." },
  weak_password: { status: 400, message: "That password is too easy to guess. Try a longer one." },
  over_request_rate_limit: { status: 429, message: "Too many tries. Wait a few minutes, then try again." },
  over_email_send_rate_limit: { status: 429, message: "Too many new accounts right now. Try again in an hour." },
};

function toPublicError(error: AuthError): PublicError {
  const known = AUTH_PROBLEMS[error.code ?? ""];
  if (known) return new PublicError(known.status, known.message);
  console.error("Sign-in service error", { code: error.code, status: error.status });
  return new PublicError(502, "The sign-in service didn't answer properly. Please try again.");
}

async function findAccount(database: SupabaseClient): Promise<Account | null> {
  const { data } = await database.auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
}

/** For routes that only make sense when signed in. */
export async function requireAccount(): Promise<{ database: SupabaseClient; account: Account }> {
  const database = await createVisitorDatabase();
  const account = await findAccount(database);
  if (!account) throw new PublicError(401, "You're signed out. Sign in again to save your year.");
  return { database, account };
}

async function readSnapshot(database: SupabaseClient, account: Account): Promise<AccountSnapshot> {
  const [year, story] = await Promise.all([
    database.from("saved_years").select("state, saved_at").eq("user_id", account.id).maybeSingle(),
    database.from("shared_stories").select("id").eq("user_id", account.id).maybeSingle(),
  ]);
  if (year.error || story.error) {
    console.error("Couldn't read the saved year", { code: (year.error ?? story.error)?.code });
    throw new PublicError(502, "Your saved year couldn't be opened. Please try again.");
  }
  return {
    isAvailable: true,
    account,
    saved: year.data && { state: year.data.state, savedAt: year.data.saved_at },
    sharedStoryId: story.data?.id ?? null,
  };
}

export async function openAccount(): Promise<AccountSnapshot> {
  if (!isDatabaseConfigured()) return { ...SIGNED_OUT, isAvailable: false };
  const database = await createVisitorDatabase();
  const account = await findAccount(database);
  return account ? readSnapshot(database, account) : SIGNED_OUT;
}

export async function signIn(credentials: Credentials): Promise<AccountSnapshot> {
  const database = await createVisitorDatabase();
  const { data, error } = await database.auth.signInWithPassword(credentials);
  if (error) throw toPublicError(error);
  return readSnapshot(database, { id: data.user.id, email: data.user.email ?? "" });
}

export async function signUp(credentials: Credentials): Promise<AccountSnapshot> {
  const database = await createVisitorDatabase();
  const { data, error } = await database.auth.signUp(credentials);
  if (error) throw toPublicError(error);
  if (!data.user || !data.session) {
    throw new PublicError(403, "Almost there. Open the link we emailed you, then sign in.");
  }
  return { ...SIGNED_OUT, account: { id: data.user.id, email: data.user.email ?? "" } };
}

export async function signOut(): Promise<AccountSnapshot> {
  const database = await createVisitorDatabase();
  await database.auth.signOut({ scope: "local" });
  return SIGNED_OUT;
}

/** Removes the account. The database deletes the saved year and shared story with it. */
export async function deleteAccount(): Promise<AccountSnapshot> {
  const { database } = await requireAccount();
  const { error } = await database.rpc("delete_my_account");
  if (error) {
    console.error("Couldn't delete an account", { code: error.code });
    throw new PublicError(502, "Your account couldn't be deleted. Please try again.");
  }
  return signOut();
}
