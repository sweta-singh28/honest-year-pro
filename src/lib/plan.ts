import { QUARTERS, type Goal, type Quarter } from "./types";

/** Rounded, so sums such as 0.1 + 0.2 don't go over a limit they only just meet. */
function hoursNeeded(goals: Goal[], quarter: Quarter): number {
  const total = goals.reduce((sum, goal) => (goal.quarter === quarter ? sum + goal.weeklyHours : sum), 0);
  return Math.round(total * 100) / 100;
}

/**
 * Keeps a plan realistic. Goals arrive in priority order; once a quarter's weekly
 * hours are used up, further goals are parked instead of overloading the user.
 */
export function fitToBudget(goals: Goal[], hoursPerWeek: number): { goals: Goal[]; parked: Goal[] } {
  const kept: Goal[] = [];
  const parked: Goal[] = [];

  for (const goal of goals) {
    const fits = hoursNeeded([...kept, goal], goal.quarter) <= hoursPerWeek;
    (fits ? kept : parked).push(goal);
  }
  return { goals: kept, parked };
}

/** The quarters whose goals together need more time each week than the user has. */
export function overBudget(goals: Goal[], hoursPerWeek: number): { quarter: Quarter; hours: number }[] {
  return QUARTERS.map((quarter) => ({ quarter, hours: hoursNeeded(goals, quarter) })).filter(
    ({ hours }) => hours > hoursPerWeek,
  );
}
