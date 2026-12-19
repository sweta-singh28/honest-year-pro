import { describe, expect, it } from "vitest";
import { formatEntryText } from "@/lib/format";

describe("formatEntryText", () => {
  it("shows a table row without the column names everyone can guess", () => {
    const text = "Category: Health; Description: Gym membership, monthly; Amount: 1800";
    expect(formatEntryText({ text, amount: 1800 })).toBe("Health, Gym membership, monthly");
  });

  it("keeps column names that carry meaning, and an amount that was not read", () => {
    const text = "Item: Desk; Refunded: yes; Amount: 1,200";
    expect(formatEntryText({ text, amount: null })).toBe("Desk, Refunded: yes, Amount: 1,200");
  });

  it("leaves written sentences alone", () => {
    const text = "Note: slept badly; the call ran late";
    expect(formatEntryText({ text, amount: null })).toBe(text);
  });
});
