"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { planToIcs } from "@/lib/calendar";
import { downloadText } from "@/lib/download";
import type { Plan } from "@/lib/types";
import { Button } from "./ui";

export function PlanCalendarButton({ plan, year }: { plan: Plan; year: number }) {
  const [status, setStatus] = useState("");

  const addToCalendar = () => {
    downloadText(`plan-${year}.ics`, planToIcs(plan, year, new Date()), "text/calendar");
    setStatus("Calendar file downloaded. Open it to add your first steps and check-ins.");
  };

  return (
    <div className="flex flex-col gap-1 sm:max-w-xs sm:items-end sm:text-right">
      <Button variant="secondary" onClick={addToCalendar} disabled={plan.goals.length === 0}>
        <CalendarPlus aria-hidden="true" />
        Add to calendar
      </Button>
      <p role="status" className="text-sm text-muted">
        {status}
      </p>
    </div>
  );
}
