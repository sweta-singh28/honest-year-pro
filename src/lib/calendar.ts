import { APP_NAME } from "./brand";
import { QUARTERS, type Goal, type Plan } from "./types";

const MS_PER_DAY = 86_400_000;
const MONTHS_PER_QUARTER = 3;
const LINE_BREAK = "\r\n";
/** The longest line RFC 5545 allows, in bytes rather than characters. */
const MAX_LINE_OCTETS = 75;

const encoder = new TextEncoder();

interface AllDayEvent {
  uid: string;
  day: Date;
  summary: string;
  description: string;
}

function escapeText(value: string): string {
  return value.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");
}

/** Breaks between whole characters, because half of a multi-byte one is unreadable. */
function foldLine(line: string): string {
  let folded = "";
  let octets = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (octets + size > MAX_LINE_OCTETS) {
      folded += `${LINE_BREAK} `;
      octets = 1;
    }
    folded += character;
    octets += size;
  }
  return folded;
}

/** "20270104" */
function formatDay(day: Date): string {
  return day.toISOString().slice(0, 10).replaceAll("-", "");
}

/** "20261219T101500Z" */
function formatStamp(time: Date): string {
  return time.toISOString().replace(/[-:]|\.\d+/g, "");
}

function firstMonday(year: number, month: number): Date {
  const weekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  return new Date(Date.UTC(year, month, 1 + ((8 - weekday) % 7)));
}

function goalEvents(goal: Goal, planId: string, year: number): AllDayEvent[] {
  const startMonth = QUARTERS.indexOf(goal.quarter) * MONTHS_PER_QUARTER;
  return [
    {
      uid: `${planId}-${goal.id}-start@honest-year`,
      day: firstMonday(year, startMonth),
      summary: `First step: ${goal.firstStep}`,
      description: `Goal: ${goal.title}`,
    },
    {
      uid: `${planId}-${goal.id}-check@honest-year`,
      // Day 0 of the next quarter is the last day of this one.
      day: new Date(Date.UTC(year, startMonth + MONTHS_PER_QUARTER, 0)),
      summary: `Check in: ${goal.title}`,
      description: `You'll know it's working when: ${goal.measure}`,
    },
  ];
}

function eventLines({ uid, day, summary, description }: AllDayEvent, stamp: string): string[] {
  return [
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${formatDay(day)}`,
    // The end date is exclusive, so a one-day event ends on the day after.
    `DTEND;VALUE=DATE:${formatDay(new Date(day.getTime() + MS_PER_DAY))}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    // Reminders shouldn't mark the whole day as busy.
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

/**
 * Writes the plan as an iCalendar file (RFC 5545). Each goal gets its first step in the first
 * week of its quarter and a check-in on the last day. Event IDs depend only on the plan and the
 * goal, so calendars can update an event after an edit instead of adding a second one.
 */
export function planToIcs({ id, goals }: Pick<Plan, "id" | "goals">, year: number, now: Date): string {
  const stamp = formatStamp(now);
  const events = goals.flatMap((goal) => goalEvents(goal, id, year));
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${APP_NAME}//Plan//EN`,
    ...events.flatMap((event) => eventLines(event, stamp)),
    "END:VCALENDAR",
  ];
  return lines.map((line) => foldLine(line) + LINE_BREAK).join("");
}
