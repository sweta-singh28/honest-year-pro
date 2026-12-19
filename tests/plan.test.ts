import { describe, expect, it } from "vitest";
import { fitToBudget, overBudget } from "@/lib/plan";
import { makeGoal } from "./helpers";

describe("fitToBudget", () => {
  it("parks what doesn't fit and still tries smaller goals after it", () => {
    const goals = [
      makeGoal({ id: "G1", weeklyHours: 3 }),
      makeGoal({ id: "G2", weeklyHours: 2 }),
      makeGoal({ id: "G3", weeklyHours: 1 }),
      makeGoal({ id: "G4", weeklyHours: 4, quarter: "Q2" }),
    ];
    const { goals: kept, parked } = fitToBudget(goals, 4);
    expect(kept.map((goal) => goal.id)).toEqual(["G1", "G3", "G4"]);
    expect(parked.map((goal) => goal.id)).toEqual(["G2"]);
  });
});

describe("overBudget", () => {
  it("adds up each quarter separately and returns only those over the limit", () => {
    const goals = [
      makeGoal({ weeklyHours: 4 }),
      makeGoal({ weeklyHours: 2 }),
      makeGoal({ weeklyHours: 4, quarter: "Q2" }),
      makeGoal({ weeklyHours: 5, quarter: "Q4" }),
    ];
    expect(overBudget(goals, 4)).toEqual([
      { quarter: "Q1", hours: 6 },
      { quarter: "Q4", hours: 5 },
    ]);
  });

  it("accepts a quarter that meets the limit exactly, even with decimals", () => {
    const goals = [makeGoal({ weeklyHours: 1.1 }), makeGoal({ weeklyHours: 2.2 })];
    expect(1.1 + 2.2).toBeGreaterThan(3.3);
    expect(overBudget(goals, 3.3)).toEqual([]);
  });

  it("never warns about a plan that fitToBudget has just fitted", () => {
    const goals = [3, 2, 1.5, 0.5].map((weeklyHours) => makeGoal({ weeklyHours }));
    expect(overBudget(fitToBudget(goals, 4).goals, 4)).toEqual([]);
  });
});
