import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteAccount, openAccount, signIn, signOut, signUp } from "@/server/accounts";
import { hashPassword, isPasswordCorrect } from "@/server/passwords";
import { saveYear } from "@/server/saved-years";
import { initialState } from "@/state/year-state";
import { createFakeD1 } from "./fake-d1";
import { makeEntry } from "./helpers";

const browser = vi.hoisted(() => ({ cookies: new Map<string, string>(), env: {} as { DB?: unknown } }));

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: browser.env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (browser.cookies.has(name) ? { value: browser.cookies.get(name) } : undefined),
    set: (name: string, value: string) => browser.cookies.set(name, value),
    delete: (name: string) => browser.cookies.delete(name),
  }),
}));

const FIRST = { email: "first@example.com", password: "long-enough-1" };
const SECOND = { email: "second@example.com", password: "long-enough-2" };
const state = { ...initialState, entries: [makeEntry()] };

let database: ReturnType<typeof createFakeD1>;
beforeEach(() => {
  database = createFakeD1();
  browser.cookies.clear();
  browser.env = { DB: database };
});

describe("passwords", () => {
  it("are stored with a new salt each time and never in plain text", async () => {
    const [one, two] = [await hashPassword(FIRST.password), await hashPassword(FIRST.password)];
    expect(one).not.toBe(two);
    expect(one).not.toContain(FIRST.password);
    expect(await isPasswordCorrect(FIRST.password, one)).toBe(true);
    expect(await isPasswordCorrect(SECOND.password, one)).toBe(false);
  });

  it("are never correct for an unknown account", async () => {
    expect(await isPasswordCorrect(FIRST.password, null)).toBe(false);
  });
});

describe("accounts", () => {
  it("stays signed in after signing up", async () => {
    const { account } = await signUp(FIRST);
    expect(account?.email).toBe(FIRST.email);
    expect((await openAccount()).account).toEqual(account);
  });

  it("refuses a second account with the same email, whatever its capitals", async () => {
    await signUp(FIRST);
    await expect(signUp({ ...FIRST, email: "First@Example.com" })).rejects.toMatchObject({ status: 409 });
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    await signUp(FIRST);
    const wrongPassword = await signIn({ ...FIRST, password: "something-else" }).catch((error) => error);
    const unknownEmail = await signIn(SECOND).catch((error) => error);
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail).toEqual(wrongPassword);
  });

  it("ends the session when signing out, even for a copied cookie", async () => {
    await signUp(FIRST);
    const copied = new Map(browser.cookies);
    expect((await signOut()).account).toBeNull();
    browser.cookies = copied;
    expect((await openAccount()).account).toBeNull();
  });

  it("ignores a session that has expired", async () => {
    await signUp(FIRST);
    vi.useFakeTimers({ now: Date.now() + 31 * 24 * 60 * 60 * 1000, toFake: ["Date"] });
    expect((await openAccount()).account).toBeNull();
    vi.useRealTimers();
  });

  it("opens the saved year again after signing in, and only for its owner", async () => {
    await signUp(FIRST);
    await saveYear({ state });
    await signOut();
    expect((await signUp(SECOND)).saved).toBeNull();
    expect((await openAccount()).saved).toBeNull();
    await signOut();
    expect((await signIn(FIRST)).saved?.state).toEqual(state);
  });

  it("removes everything with the account, and leaves other accounts alone", async () => {
    await signUp(SECOND);
    await signOut();
    await signUp(FIRST);
    await saveYear({ state });
    await deleteAccount();
    expect(["users", "sessions", "saved_years", "shared_stories"].map(database.count)).toEqual([1, 0, 0, 0]);
    await expect(signIn(FIRST)).rejects.toMatchObject({ status: 401 });
    expect((await signIn(SECOND)).account?.email).toBe(SECOND.email);
  });

  it("offers only guest mode without a database", async () => {
    browser.env = {};
    expect(await openAccount()).toMatchObject({ isAvailable: false, account: null });
    await expect(signIn(FIRST)).rejects.toMatchObject({ status: 503 });
  });
});
