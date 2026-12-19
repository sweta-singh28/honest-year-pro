import type { Account, AccountSnapshot, Credentials } from "@/lib/account";
import { isDatabaseConfigured, openDatabase, runQuery, type Database } from "./database";
import { PublicError } from "./errors";
import { hashPassword, isPasswordCorrect } from "./passwords";
import { endSession, findSessionAccount, startSession } from "./sessions";

const SIGNED_OUT: AccountSnapshot = { isAvailable: true, account: null, saved: null, sharedStoryId: null };
const SIGN_IN_PROBLEM = "The sign-in service didn't answer properly. Please try again.";

const findAccount = (database: Database) => runQuery(findSessionAccount(database), SIGN_IN_PROBLEM);

/** For routes that only make sense when signed in. */
export async function requireAccount(): Promise<{ database: Database; account: Account }> {
  const database = openDatabase();
  const account = await findAccount(database);
  if (!account) throw new PublicError(401, "You're signed out. Sign in again to save your year.");
  return { database, account };
}

async function readSnapshot(database: Database, account: Account): Promise<AccountSnapshot> {
  const [year, story] = await runQuery(
    Promise.all([
      database
        .prepare("select state, saved_at from saved_years where user_id = ?")
        .bind(account.id)
        .first<{ state: string; saved_at: string }>(),
      database.prepare("select id from shared_stories where user_id = ?").bind(account.id).first<{ id: string }>(),
    ]),
    "Your saved year couldn't be opened. Please try again.",
  );
  return {
    isAvailable: true,
    account,
    saved: year && { state: JSON.parse(year.state), savedAt: year.saved_at },
    sharedStoryId: story?.id ?? null,
  };
}

export async function openAccount(): Promise<AccountSnapshot> {
  if (!isDatabaseConfigured()) return { ...SIGNED_OUT, isAvailable: false };
  const database = openDatabase();
  const account = await findAccount(database);
  return account ? readSnapshot(database, account) : SIGNED_OUT;
}

export async function signIn({ email, password }: Credentials): Promise<AccountSnapshot> {
  const database = openDatabase();
  const user = await runQuery(
    database
      .prepare("select id, email, password_hash from users where email = ?")
      .bind(email.toLowerCase())
      .first<Account & { password_hash: string }>(),
    SIGN_IN_PROBLEM,
  );
  const isCorrect = await isPasswordCorrect(password, user?.password_hash ?? null);
  if (!user || !isCorrect) {
    throw new PublicError(401, "That email and password don't match. Check both and try again.");
  }
  await runQuery(startSession(database, user.id), SIGN_IN_PROBLEM);
  return readSnapshot(database, { id: user.id, email: user.email });
}

export async function signUp({ email, password }: Credentials): Promise<AccountSnapshot> {
  const database = openDatabase();
  const account = await runQuery(
    database
      .prepare(
        "insert into users (id, email, password_hash, created_at) values (?, ?, ?, ?) on conflict (email) do nothing returning id, email",
      )
      .bind(crypto.randomUUID(), email.toLowerCase(), await hashPassword(password), new Date().toISOString())
      .first<Account>(),
    SIGN_IN_PROBLEM,
  );
  if (!account) throw new PublicError(409, "There's already an account with this email. Sign in instead.");
  await runQuery(startSession(database, account.id), SIGN_IN_PROBLEM);
  return { ...SIGNED_OUT, account };
}

export async function signOut(): Promise<AccountSnapshot> {
  await runQuery(endSession(openDatabase()), SIGN_IN_PROBLEM);
  return SIGNED_OUT;
}

/** Removes the account with everything that belongs to it, in one step. */
export async function deleteAccount(): Promise<AccountSnapshot> {
  const { database, account } = await requireAccount();
  const statements = [
    "delete from shared_stories where user_id = ?",
    "delete from saved_years where user_id = ?",
    "delete from sessions where user_id = ?",
    "delete from users where id = ?",
  ].map((sql) => database.prepare(sql).bind(account.id));
  await runQuery(database.batch(statements), "Your account couldn't be deleted. Please try again.");
  return signOut();
}
