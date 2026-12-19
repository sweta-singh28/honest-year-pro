import { describe, expect, it } from "vitest";
import { planToIcs } from "@/lib/calendar";
import { parseIcs } from "@/lib/parse/ics";
import type { Goal } from "@/lib/types";
import { makeGoal, makePlan } from "./helpers";

const NOW = new Date("2026-12-19T10:15:30.123Z");
const HINDI = "हर सुबह तीस मिनट टहलना और शाम को परिवार के साथ बैठकर दिन की बातें लिखना";

function write(...goals: Goal[]): string {
  return planToIcs(makePlan({ goals }), 2027, NOW);
}

function unfold(ics: string): string[] {
  return ics.replaceAll("\r\n ", "").split("\r\n");
}

describe("planToIcs", () => {
  it("writes a first step and a check-in for each goal, as whole days with an exclusive end", () => {
    expect(unfold(write(makeGoal()))).toEqual([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Honest Year//Plan//EN",
      "BEGIN:VEVENT",
      "UID:plan-1-G1-start@honest-year",
      "DTSTAMP:20261219T101530Z",
      "DTSTART;VALUE=DATE:20270104",
      "DTEND;VALUE=DATE:20270105",
      "SUMMARY:First step: Pick two days.",
      "DESCRIPTION:Goal: Walk twice a week",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
      "BEGIN:VEVENT",
      "UID:plan-1-G1-check@honest-year",
      "DTSTAMP:20261219T101530Z",
      "DTSTART;VALUE=DATE:20270331",
      "DTEND;VALUE=DATE:20270401",
      "SUMMARY:Check in: Walk twice a week",
      "DESCRIPTION:You'll know it's working when: Walks per week",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ]);
  });

  it.each([
    ["Q1", "2027-01-04", "2027-03-31"],
    ["Q2", "2027-04-05", "2027-06-30"],
    ["Q3", "2027-07-05", "2027-09-30"],
    ["Q4", "2027-10-04", "2027-12-31"],
  ] as const)("starts %s goals on its first Monday and checks in on its last day", (quarter, start, end) => {
    const { entries } = parseIcs(write(makeGoal({ quarter })));
    expect(entries.map((entry) => entry.date)).toEqual([start, end]);
  });

  it("ends a 31 December check-in on 1 January", () => {
    expect(write(makeGoal({ quarter: "Q4" }))).toContain("DTEND;VALUE=DATE:20280101\r\n");
  });

  it("gives every event its own ID", () => {
    const ids = write(makeGoal({ id: "G1" }), makeGoal({ id: "G2" })).match(/^UID:.*$/gm) ?? [];
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });

  it("escapes commas, semicolons, backslashes and line breaks", () => {
    const lines = unfold(write(makeGoal({ title: "Read, write; rest", firstStep: "Open C:\\notes\nthen plan" })));
    expect(lines).toContain("SUMMARY:First step: Open C:\\\\notes\\nthen plan");
    expect(lines).toContain("DESCRIPTION:Goal: Read\\, write\\; rest");
  });

  it("keeps every line within 75 bytes without cutting a character in half", () => {
    const ics = write(makeGoal({ title: HINDI, firstStep: "Walk 🚶 ".repeat(30).trim() }));
    const lines = ics.split("\r\n");
    expect(Math.max(...lines.map((line) => Buffer.byteLength(line)))).toBeLessThanOrEqual(75);
    expect(lines.some((line) => line.startsWith(" "))).toBe(true);
    expect(Buffer.from(ics).toString()).toBe(ics);
    expect(unfold(ics)).toContain(`SUMMARY:Check in: ${HINDI}`);
  });

  it("uses CRLF for every line ending", () => {
    expect(write(makeGoal({ title: "One\ntwo\rthree" })).replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("is read back correctly by the app's own calendar import", () => {
    const title = `Read, write; rest in C:\\new notes: ${HINDI}`;
    const { entries, warnings } = parseIcs(write(makeGoal({ title, firstStep: "Pick a book.\nOpen it." })));
    expect(entries).toEqual([
      { date: "2027-01-04", kind: "calendar", text: "First step: Pick a book. Open it.", amount: null, hours: null },
      { date: "2027-03-31", kind: "calendar", text: `Check in: ${title}`, amount: null, hours: null },
    ]);
    expect(warnings).toEqual([]);
  });
});
