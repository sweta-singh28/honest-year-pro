import { describe, expect, it } from "vitest";
import { monthlyStats } from "@/lib/evidence";
import { axisTicks, insightsCiting, kindShares, peakMonth, totalOf } from "@/lib/overview";
import { makeEntry, makeInsight } from "./helpers";

const entries = [
  makeEntry({ id: "E1", date: "2026-03-04", hours: 2 }),
  makeEntry({ id: "E2", date: "2026-03-09", hours: 3 }),
  makeEntry({ id: "E3", date: "2026-10-01", hours: 9, amount: 400 }),
];
const months = monthlyStats(entries, 2026);

describe("overview figures", () => {
  it("adds up each measure across the year", () => {
    expect(totalOf(months, "entries")).toBe(3);
    expect(totalOf(months, "hours")).toBe(14);
    expect(totalOf(months, "spend")).toBe(400);
  });

  it("finds a different peak month for each measure", () => {
    expect(peakMonth(months, "entries").month).toBe("2026-03");
    expect(peakMonth(months, "hours").month).toBe("2026-10");
  });

  it("falls back to January when nothing was recorded", () => {
    expect(peakMonth(monthlyStats([], 2026), "spend").month).toBe("2026-01");
  });
});

describe("insightsCiting", () => {
  it("returns only insights in use that cite an entry from the month", () => {
    const march = makeInsight({ id: "I1", evidenceIds: ["E1", "E3"] });
    const october = makeInsight({ id: "I2", evidenceIds: ["E3"] });
    const dismissed = makeInsight({ id: "I3", evidenceIds: ["E2"], status: "dismissed" });
    expect(insightsCiting([march, october, dismissed], entries, "2026-03")).toEqual([march]);
  });
});

describe("kindShares", () => {
  it("counts each kind in the order asked for and leaves out empty ones", () => {
    const mixed = monthlyStats([...entries, makeEntry({ id: "E4", kind: "expense" })], 2026);
    expect(kindShares(mixed, ["expense", "project", "journal"])).toEqual([
      { kind: "expense", count: 1, percent: 25 },
      { kind: "journal", count: 3, percent: 75 },
    ]);
  });
});

describe("axisTicks", () => {
  it.each([
    [0, [0, 1]],
    [3, [0, 1, 2, 3]],
    [19, [0, 5, 10, 15, 20]],
    [8400, [0, 2500, 5000, 7500, 10000]],
  ])("covers a highest value of %i with round numbers", (highest, ticks) => {
    expect(axisTicks(highest)).toEqual(ticks);
  });
});
