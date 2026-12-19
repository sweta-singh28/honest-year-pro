import { beforeEach, describe, expect, it, vi } from "vitest";
import { parsePrivateTerms, shareableFingerprint } from "@/lib/privacy";
import type { Entry } from "@/lib/types";
import { yearStateSchema } from "@/server/saved-state";
import { openAccount, signUp } from "@/server/accounts";
import { deleteYear, findSharedStory, saveYear, shareStory, stopSharing } from "@/server/saved-years";
import { initialState, type YearState } from "@/state/year-state";
import { createFakeD1 } from "./fake-d1";
import { makeEntry, makeInsight, makePlan } from "./helpers";

const LINK = "0b0e7c3a-1111-4222-8333-444455556666";
const OWNER = { email: "owner@example.com", password: "long-enough-1" };

const browser = vi.hoisted(() => ({ cookies: new Map<string, string>(), env: {} as { DB?: unknown } }));

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: browser.env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (browser.cookies.has(name) ? { value: browser.cookies.get(name) } : undefined),
    set: (name: string, value: string) => browser.cookies.set(name, value),
    delete: (name: string) => browser.cookies.delete(name),
  }),
}));

function makeYear(entries: Entry[] = [makeEntry()], privateTerms = ""): YearState {
  return {
    ...initialState,
    entries,
    privateTerms,
    analysis: { headline: "A full year.", insights: [makeInsight()], gaps: [] },
    plan: makePlan(),
    story: {
      story: {
        title: "A walking year",
        opening: "It began slowly.",
        chapters: [{ heading: "March", body: "Long walks helped.", evidenceIds: ["E1"] }],
        closing: "Onwards.",
      },
      fingerprint: shareableFingerprint(entries, parsePrivateTerms(privateTerms)),
      withheld: 0,
    },
  };
}

let database: ReturnType<typeof createFakeD1>;
beforeEach(async () => {
  database = createFakeD1();
  browser.cookies.clear();
  browser.env = { DB: database };
  await signUp(OWNER);
});

describe("yearStateSchema", () => {
  it("accepts a complete year", () => {
    expect(yearStateSchema.safeParse(makeYear()).error).toBeUndefined();
  });

  it("refuses entries that are hidden from the AI", () => {
    const result = yearStateSchema.safeParse(makeYear([makeEntry({ visibility: "excluded" })]));
    expect(result.error?.issues[0].message).toBe("Hidden entries can't be saved.");
  });
});

describe("saveYear", () => {
  it("keeps one year per account and keeps a current story shared", async () => {
    await saveYear({ state: makeYear() });
    const { sharedStoryId } = await shareStory();
    const state = { ...makeYear(), isPlanStale: true };
    expect((await saveYear({ state })).canStayShared).toBe(true);
    expect(database.count("saved_years")).toBe(1);
    expect(await openAccount()).toMatchObject({ saved: { state }, sharedStoryId });
  });

  it("turns off the public link when the privacy choices changed", async () => {
    await saveYear({ state: makeYear() });
    const { sharedStoryId } = await shareStory();
    expect((await saveYear({ state: { ...makeYear(), privateTerms: "walk" } })).canStayShared).toBe(false);
    expect(await findSharedStory(sharedStoryId)).toBeNull();
  });

  it("refuses a visitor who isn't signed in", async () => {
    browser.cookies.clear();
    await expect(saveYear({ state: makeYear() })).rejects.toMatchObject({ status: 401 });
    expect(database.count("saved_years")).toBe(0);
  });
});

describe("deleteYear", () => {
  it("removes the year and its public link, but not the account", async () => {
    await saveYear({ state: makeYear() });
    const { sharedStoryId } = await shareStory();
    await deleteYear();
    expect(await findSharedStory(sharedStoryId)).toBeNull();
    expect(await openAccount()).toMatchObject({ account: { email: OWNER.email }, saved: null, sharedStoryId: null });
  });
});

describe("shareStory", () => {
  it("publishes the saved story without entry IDs, and keeps its link when shared again", async () => {
    await saveYear({ state: makeYear() });
    const { sharedStoryId } = await shareStory();
    const shared = await findSharedStory(sharedStoryId);
    expect(shared).toMatchObject({ year: 2026, story: { title: "A walking year" } });
    expect(JSON.stringify(shared)).not.toContain("E1");
    expect(await shareStory()).toEqual({ sharedStoryId });
  });

  it("checks private words again before publishing", async () => {
    const year = makeYear([makeEntry({ text: "Quiet day." })], "Rohan");
    year.story!.story.chapters[0].body = "Rohan came along.";
    await saveYear({ state: year });
    const { sharedStoryId } = await shareStory();
    expect(JSON.stringify(await findSharedStory(sharedStoryId))).not.toContain("Rohan");
  });

  it.each([
    ["the story is out of date", { ...makeYear(), privateTerms: "walk" }],
    ["no story was written", { ...makeYear(), story: null }],
    ["nothing is saved", null],
  ])("refuses when %s", async (_, state) => {
    if (state) await saveYear({ state });
    await expect(shareStory()).rejects.toMatchObject({ status: 409 });
    expect(database.count("shared_stories")).toBe(0);
  });
});

describe("stopSharing", () => {
  it("turns the link off", async () => {
    await saveYear({ state: makeYear() });
    const { sharedStoryId } = await shareStory();
    await stopSharing();
    expect(await findSharedStory(sharedStoryId)).toBeNull();
  });
});

describe("findSharedStory", () => {
  it("returns null for a link that is malformed or unknown", async () => {
    expect(await findSharedStory("not-a-link")).toBeNull();
    expect(await findSharedStory(LINK)).toBeNull();
  });
});
