import { useState } from "react";
import { QUARTERS, type Plan } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { GoalItem } from "./goal-item";
import { ListRow } from "./list-row";
import { Button } from "./ui";

interface PlanBoardProps {
  plan: Plan;
  /** Runs when a goal leaves its place, because the button that had the focus is gone. */
  onGoalLeft: () => void;
}

/** The goals in the order they start, then what to stop and what didn't fit. */
export function PlanBoard({ plan: { goals, stopDoing, parked }, onGoalLeft }: PlanBoardProps) {
  const { dispatch } = useYear();
  const [isStopOpen, setIsStopOpen] = useState(false);
  const [isParkedOpen, setIsParkedOpen] = useState(false);

  const unpark = (id: string) => {
    dispatch({ type: "goalUnparked", id });
    onGoalLeft();
  };

  return (
    <ul className="row-list">
      {QUARTERS.flatMap((quarter) => goals.filter((goal) => goal.quarter === quarter)).map((goal) => (
        <GoalItem key={goal.id} goal={goal} onLeave={onGoalLeft} />
      ))}
      {stopDoing.length > 0 && (
        <ListRow
          title="Stop doing"
          note={countOf(stopDoing.length, "thing")}
          isOpen={isStopOpen}
          onToggle={() => setIsStopOpen(!isStopOpen)}
        >
          <ul className="list-disc space-y-1.5 pl-5">
            {stopDoing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ListRow>
      )}
      {parked.length > 0 && (
        <ListRow
          title="Didn't fit your hours"
          note={countOf(parked.length, "goal")}
          isOpen={isParkedOpen}
          onToggle={() => setIsParkedOpen(!isParkedOpen)}
        >
          <ul className="space-y-3">
            {parked.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between gap-4">
                <div>
                  <p>{goal.title}</p>
                  <p className="text-sm text-muted">
                    {goal.quarter}, {goal.weeklyHours}h a week
                  </p>
                </div>
                <Button
                  variant="secondary"
                  aria-label={`Move into plan: ${goal.title}`}
                  onClick={() => unpark(goal.id)}
                >
                  Move into plan
                </Button>
              </li>
            ))}
          </ul>
        </ListRow>
      )}
    </ul>
  );
}

function countOf(count: number, noun: string): string {
  return `${count} ${count === 1 ? noun : `${noun}s`}`;
}
