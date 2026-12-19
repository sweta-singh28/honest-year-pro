import { timingSafeEqual } from "node:crypto";

/** The most that Cloudflare Workers allow. */
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;

/** Has the same cost to check as a real one, so an unknown email takes as long as a wrong password. */
const NO_ACCOUNT_HASH = `pbkdf2$${ITERATIONS}$${"A".repeat(22)}==$${"A".repeat(43)}=`;

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<Buffer> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return Buffer.from(
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, HASH_BITS),
  );
}

/** Gives "pbkdf2$iterations$salt$hash", so the cost can be raised later without locking anyone out. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(password, salt, ITERATIONS);
  return ["pbkdf2", ITERATIONS, Buffer.from(salt).toString("base64"), hash.toString("base64")].join("$");
}

/** Pass null when there is no account with this email. The answer is then always false. */
export async function isPasswordCorrect(password: string, stored: string | null): Promise<boolean> {
  const [, iterations, salt, hash] = (stored ?? NO_ACCOUNT_HASH).split("$");
  const expected = Buffer.from(hash, "base64");
  const actual = await derive(password, new Uint8Array(Buffer.from(salt, "base64")), Number(iterations));
  return timingSafeEqual(actual, expected) && stored !== null;
}
