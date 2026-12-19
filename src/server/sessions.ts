import { cookies } from "next/headers";
import type { Account } from "@/lib/account";
import type { Database } from "./database";

const COOKIE = "orbit-session";
const LIFETIME_SECONDS = 30 * 24 * 60 * 60;

async function hashToken(token: string): Promise<string> {
  return Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))).toString("hex");
}

async function readTokenHash(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? hashToken(token) : null;
}

/** Signs the visitor in on this browser. Page scripts can't read the cookie. */
export async function startSession(database: Database, userId: string): Promise<void> {
  const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
  const now = Date.now();
  await database.batch([
    database
      .prepare("delete from sessions where user_id = ? and expires_at <= ?")
      .bind(userId, new Date(now).toISOString()),
    database
      .prepare("insert into sessions (token_hash, user_id, expires_at) values (?, ?, ?)")
      .bind(await hashToken(token), userId, new Date(now + LIFETIME_SECONDS * 1000).toISOString()),
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LIFETIME_SECONDS,
  });
}

/** Finds who is signed in on this browser, or null when nobody is or the session ended. */
export async function findSessionAccount(database: Database): Promise<Account | null> {
  const tokenHash = await readTokenHash();
  if (!tokenHash) return null;
  return database
    .prepare(
      "select users.id, users.email from sessions join users on users.id = sessions.user_id where token_hash = ? and expires_at > ?",
    )
    .bind(tokenHash, new Date().toISOString())
    .first<Account>();
}

export async function endSession(database: Database): Promise<void> {
  const tokenHash = await readTokenHash();
  if (tokenHash) await database.prepare("delete from sessions where token_hash = ?").bind(tokenHash).run();
  (await cookies()).delete(COOKIE);
}
