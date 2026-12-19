import { overBudget } from "@/lib/plan";
import { QUARTERS, type Plan } from "@/lib/types";
import { GoalItem } from "./goal-item";
import { QUARTER_STYLES } from "./quarters";

interface PlanBoardProps {
  plan: Plan;
  /** Runs when a goal is removed or moves to another quarter, because its card and the focus on it are gone. */
  onGoalLeft: () => void;
}

/** The whole year in one strip, then the goals in the order they start. */
export function PlanBoard({ plan: { goals, hoursPerWeek }, onGoalLeft }: PlanBoardProps) {
  // With a limit of zero, this lists every quarter that needs any time at all.
  const busyQuarters = overBudget(goals, 0);

  return (
    <>
      <ol className="night grid grid-cols-2 gap-x-3 gap-y-5 rounded-card p-5 lg:grid-cols-4" aria-label="Hours a week">
        {QUARTERS.map((quarter) => {
          const { months, solid } = QUARTER_STYLES[quarter];
          const hours = busyQuarters.find((busy) => busy.quarter === quarter)?.hours ?? 0;
          const isOver = hoursPerWeek !== null && hours > hoursPerWeek;
          const percent = hoursPerWeek === null ? (hours > 0 ? 100 : 0) : Math.min(100, (hours / hoursPerWeek) * 100);
          return (
            <li key={quarter}>
              <p className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{months}</span>
                <span className={`tabular-nums ${isOver ? "text-highlight" : "text-surface/75"}`}>
                  {hours === 0 ? "Free" : `${hours}h${hoursPerWeek === null ? "" : ` of ${hoursPerWeek}h`}`}
                </span>
              </p>
              <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-surface/15">
                <div className={`h-full rounded-full ${solid}`} style={{ width: `${percent}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
      <ol className="mt-4 space-y-3">
        {QUARTERS.flatMap((quarter) => goals.filter((goal) => goal.quarter === quarter)).map((goal) => (
          <GoalItem key={goal.id} goal={goal} onLeave={onGoalLeft} />
        ))}
      </ol>
    </>
  );
}
