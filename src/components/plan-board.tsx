import { overBudget } from "@/lib/plan";
import { QUARTERS, type Goal, type Plan, type Quarter } from "@/lib/types";
import { GoalItem } from "./goal-item";

const QUARTER_MONTHS: Record<Quarter, string> = {
  Q1: "Jan to Mar",
  Q2: "Apr to Jun",
  Q3: "Jul to Sep",
  Q4: "Oct to Dec",
};

interface PlanBoardProps {
  plan: Plan;
  /** Runs when a goal is removed or moves to another quarter, because its card and the focus on it are gone. */
  onGoalLeft: () => void;
}

/** The next year from left to right, one column per quarter. */
export function PlanBoard({ plan: { goals, hoursPerWeek }, onGoalLeft }: PlanBoardProps) {
  // With a limit of zero, this lists every quarter that needs any time at all.
  const busyQuarters = overBudget(goals, 0);

  return (
    <div className="stagger grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
      {QUARTERS.map((quarter) => (
        <QuarterColumn
          key={quarter}
          quarter={quarter}
          goals={goals.filter((goal) => goal.quarter === quarter)}
          hoursNeeded={busyQuarters.find((busy) => busy.quarter === quarter)?.hours ?? 0}
          hoursPerWeek={hoursPerWeek}
          onGoalLeft={onGoalLeft}
        />
      ))}
    </div>
  );
}

interface QuarterColumnProps {
  quarter: Quarter;
  goals: Goal[];
  hoursNeeded: number;
  hoursPerWeek: number | null;
  onGoalLeft: () => void;
}

function QuarterColumn({ quarter, goals, hoursNeeded, hoursPerWeek, onGoalLeft }: QuarterColumnProps) {
  const isEmpty = goals.length === 0;
  return (
    <section className="rounded-card bg-surface/60 p-3 shadow-card backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <h3 className="flex items-center gap-3 font-medium">
          <span
            className={`rounded-xl px-3 py-2 text-xl tracking-tight ${isEmpty ? "bg-tonal text-muted" : "bg-ink text-surface"}`}
          >
            {quarter}
          </span>{" "}
          {QUARTER_MONTHS[quarter]}
        </h3>
        <p className="ml-auto text-right text-sm text-muted tabular-nums">
          {hoursNeeded}h{hoursPerWeek !== null && ` of ${hoursPerWeek}h`}
        </p>
      </div>
      {hoursPerWeek !== null && <HoursBar needed={hoursNeeded} available={hoursPerWeek} />}
      {isEmpty ? (
        <p className="px-1 pt-4 pb-2 text-sm text-muted">Nothing planned.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} onLeave={onGoalLeft} />
          ))}
        </ol>
      )}
    </section>
  );
}

/** How much of the week is taken. The numbers are written above it. */
function HoursBar({ needed, available }: { needed: number; available: number }) {
  const percent = Math.min(100, (needed / available) * 100);
  return (
    <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-tonal">
      <div
        className={`h-full rounded-full transition-[width] duration-300 ease-emphasized ${needed > available ? "bg-danger" : "bg-accent"}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
