import { QUARTERS, type Goal } from "@/lib/types";
import { GoalItem } from "./goal-item";

interface PlanBoardProps {
  goals: Goal[];
  /** Runs when a goal is removed or moves to another quarter, because the button that had the focus is gone. */
  onGoalLeft: () => void;
}

/** The goals in the order they start. */
export function PlanBoard({ goals, onGoalLeft }: PlanBoardProps) {
  return (
    <ol className="card divide-y divide-line py-1! sm:px-7!">
      {QUARTERS.flatMap((quarter) => goals.filter((goal) => goal.quarter === quarter)).map((goal) => (
        <GoalItem key={goal.id} goal={goal} onLeave={onGoalLeft} />
      ))}
    </ol>
  );
}
