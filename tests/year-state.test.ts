import { describe, expect, it } from "vitest";
import type { Goal, Plan } from "@/lib/types";
import { initialState, upgradeState, yearReducer, type SavedState, type YearState } from "@/state/year-state";
import { makeGoal, makePlan } from "./helpers";

const draft = { title: "Walk daily", firstStep: "Lay out shoes.", weeklyHours: 5, quarter: "Q2" } as const;

function stateWith(plan: Plan | null): YearState {
  return { ...initialState, plan };
}

describe("changing the plan", () => {
  const state = stateWith(
    makePlan({
      goals: [makeGoal({ id: "G1" }), makeGoal({ id: "G2" })],
      parked: [makeGoal({ id: "G3", title: "Course" })],
    }),
  );

  it("edits only the chosen goal, keeps its ID and reasons, and doesn't mark the plan as stale", () => {
    const next = yearReducer(state, { type: "goalEdited", id: "G2", draft });
    expect(next.plan?.goals).toEqual([makeGoal({ id: "G1" }), makeGoal({ id: "G2", ...draft })]);
    expect(next.isPlanStale).toBe(false);
  });

  it("ticks and unticks a first step", () => {
    const ticked = yearReducer(state, { type: "firstStepTicked", id: "G1", isDone: true });
    expect(ticked.plan?.goals.map((goal) => goal.isFirstStepDone)).toEqual([true, false]);
    const unticked = yearReducer(ticked, { type: "firstStepTicked", id: "G1", isDone: false });
    expect(unticked).toEqual(state);
  });

  it("keeps the tick when the goal is renamed but not when the first step changes", () => {
    const goal = makeGoal({ isFirstStepDone: true });
    const ticked = stateWith(makePlan({ goals: [goal] }));
    const renamed = yearReducer(ticked, {
      type: "goalEdited",
      id: "G1",
      draft: { ...draft, firstStep: goal.firstStep },
    });
    const restarted = yearReducer(ticked, { type: "goalEdited", id: "G1", draft });
    expect(renamed.plan?.goals[0].isFirstStepDone).toBe(true);
    expect(restarted.plan?.goals[0].isFirstStepDone).toBe(false);
  });

  it("removes a goal", () => {
    const next = yearReducer(state, { type: "goalRemoved", id: "G1" });
    expect(next.plan?.goals.map((goal) => goal.id)).toEqual(["G2"]);
  });

  it("moves a parked goal to the end of the plan", () => {
    const next = yearReducer(state, { type: "goalUnparked", id: "G3" });
    expect(next.plan?.goals.map((goal) => goal.id)).toEqual(["G1", "G2", "G3"]);
    expect(next.plan?.parked).toEqual([]);
  });

  it("does nothing when there is no plan", () => {
    const empty = stateWith(null);
    expect(yearReducer(empty, { type: "goalRemoved", id: "G1" })).toBe(empty);
  });
});

describe("upgradeState", () => {
  function oldGoal(title: string) {
    const goal: Partial<Goal> = makeGoal({ title });
    delete goal.id;
    delete goal.isFirstStepDone;
    return goal;
  }

  it("gives a plan from an older version unique IDs, unticked steps and unknown hours", () => {
    const plan = {
      summary: "Old",
      stopDoing: [],
      goals: [oldGoal("Walk"), oldGoal("Read")],
      parked: [oldGoal("Course")],
    };
    const upgraded = upgradeState(JSON.parse(JSON.stringify({ plan })) as SavedState).plan;
    expect(upgraded).toMatchObject({ summary: "Old", hoursPerWeek: null });
    expect(upgraded?.id).toBeTruthy();
    expect(upgraded?.goals).toEqual([makeGoal({ id: "G1", title: "Walk" }), makeGoal({ id: "G2", title: "Read" })]);
    expect(upgraded?.parked).toEqual([makeGoal({ id: "G3", title: "Course" })]);
  });

  it("restores a current plan exactly, including the hours and ticks", () => {
    const state = stateWith(makePlan({ hoursPerWeek: 6, goals: [makeGoal({ id: "G7", isFirstStepDone: true })] }));
    expect(upgradeState(JSON.parse(JSON.stringify(state)) as SavedState)).toEqual(state);
  });

  it("accepts a saved year without a plan", () => {
    expect(upgradeState({ privateTerms: "salary" })).toEqual({ ...initialState, privateTerms: "salary" });
  });
});
