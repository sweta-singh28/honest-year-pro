import { describe, expect, it } from "vitest";
import { withoutInlineIds } from "@/lib/citations";

describe("withoutInlineIds", () => {
  it.each([
    ["I joined the gym [E1].", "I joined the gym."],
    ["Late calls [E39, E40, E139] and a cancelled trip [E6 and E7].", "Late calls and a cancelled trip."],
    ["You chose those calls (N12), and slept less (records E3-E7).", "You chose those calls, and slept less."],
    ["Your note N157 helps, but the records E12, E52, and E54 disagree.", "Your note helps, but the records disagree."],
  ])("cleans %j", (text, expected) => {
    expect(withoutInlineIds(text)).toBe(expected);
  });

  it("keeps citations, numbers, and brackets that aren't record IDs", () => {
    const reply = { evidenceIds: ["E1", "N2"], count: 3, missing: null, text: "Paid for class [8 sessions] (E-bike)." };
    expect(withoutInlineIds(reply)).toEqual(reply);
  });

  it("reaches sentences inside lists and objects", () => {
    expect(withoutInlineIds({ chapters: [{ body: "Rain [E4]." }] })).toEqual({ chapters: [{ body: "Rain." }] });
  });
});
