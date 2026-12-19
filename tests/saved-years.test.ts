import { beforeEach, describe, expect, it, vi } from "vitest";
import { parsePrivateTerms, shareableFingerprint } from "@/lib/privacy";
import type { Entry } from "@/lib/types";
import { yearStateSchema } from "@/server/saved-state";
import { findSharedStory, saveYear, shareStory } from "@/server/saved-years";
import { initialState, type YearState } from "@/state/year-state";
import { makeEntry, makeInsight, makePlan } from "./helpers";

const OWNER = "7d9f2f0e-1111-4222-8333-444455556666";
const LINK = "0b0e7c3a-1111-4222-8333-444455556666";

/** Stands in for Supabase: remembers every write and answers reads from `rows`. */
const fake = vi.hoisted(() => ({
  userId: null as string | null,
  rows: {} as Record<string, unknown>,
  writes: [] as { table: string; kind: "upsert" | "delete"; row?: Record<string, unknown> }[],
}));

vi.mock("@/server/supabase", () => {
  const from = (table: string) => {
    const read = { maybeSingle: async () => ({ data: fake.rows[table] ?? null, error: null }) };
    return {
      select: () => ({ eq: () => read }),
      delete: () => ({
        eq: async () => {
          fake.writes.push({ table, kind: "delete" });
          return { error: null };
        },
      }),
      upsert: (row: Record<string, unknown>) => {
        fake.writes.push({ table, kind: "upsert", row });
        const single = async () => ({ data: { id: "0b0e7c3a-1111-4222-8333-444455556666" }, error: null });
        return Object.assign(Promise.resolve({ error: null }), { select: () => ({ single }) });
      },
    };
  };
  const auth = {
    getClaims: async () => ({ data: fake.userId && { claims: { sub: fake.userId, email: "asha@example.com" } } }),
  };
  return {
    isDatabaseConfigured: () => true,
    createVisitorDatabase: async () => ({ auth, from }),
    createPublicDatabase: () => ({
      rpc: () => ({ maybeSingle: async () => ({ data: fake.rows.shared_story ?? null, error: null }) }),
    }),
  };
});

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

beforeEach(() => {
  fake.userId = OWNER;
  fake.rows = {};
  fake.writes = [];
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
  it("stores the year under the signed-in account and keeps a current story shared", async () => {
    const state = makeYear();
    expect((await saveYear({ state })).canStayShared).toBe(true);
    expect(fake.writes).toEqual([
      { table: "saved_years", kind: "upsert", row: expect.objectContaining({ user_id: OWNER, state }) },
    ]);
  });

  it("turns off the public link before saving a year whose privacy choices changed", async () => {
    const state = { ...makeYear(), privateTerms: "walk" };
    expect((await saveYear({ state })).canStayShared).toBe(false);
    expect(fake.writes.map(({ table, kind }) => `${kind} ${table}`)).toEqual([
      "delete shared_stories",
      "upsert saved_years",
    ]);
  });

  it("refuses a visitor who isn't signed in", async () => {
    fake.userId = null;
    await expect(saveYear({ state: makeYear() })).rejects.toMatchObject({ status: 401 });
    expect(fake.writes).toEqual([]);
  });
});

describe("shareStory", () => {
  it("publishes the saved story without entry IDs", async () => {
    fake.rows.saved_years = { state: makeYear() };
    expect(await shareStory()).toEqual({ sharedStoryId: LINK });
    const { row } = fake.writes[0];
    expect(row?.story).toMatchObject({ title: "A walking year" });
    expect(JSON.stringify(row?.story)).not.toContain("E1");
  });

  it("checks private words again before publishing", async () => {
    const year = makeYear([makeEntry({ text: "Quiet day." })], "Rohan");
    year.story!.story.chapters[0].body = "Rohan came along.";
    fake.rows.saved_years = { state: year };
    await shareStory();
    expect(JSON.stringify(fake.writes[0].row?.story)).not.toContain("Rohan");
  });

  it.each([
    ["the story is out of date", { state: { ...makeYear(), privateTerms: "walk" } }],
    ["no story was written", { state: { ...makeYear(), story: null } }],
    ["nothing is saved", undefined],
  ])("refuses when %s", async (_, saved) => {
    fake.rows.saved_years = saved;
    await expect(shareStory()).rejects.toMatchObject({ status: 409 });
    expect(fake.writes).toEqual([]);
  });
});

describe("findSharedStory", () => {
  it("returns the story behind a link", async () => {
    const { story } = makeYear().story!;
    fake.rows.shared_story = { year: 2026, story };
    expect((await findSharedStory(LINK))?.story.title).toBe("A walking year");
  });

  it("returns null for a link that is malformed or was turned off", async () => {
    expect(await findSharedStory("not-a-link")).toBeNull();
    expect(await findSharedStory(LINK)).toBeNull();
  });
});
