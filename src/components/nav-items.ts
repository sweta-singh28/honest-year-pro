import {
  BookOpenText,
  Files,
  House,
  LayoutDashboard,
  Lightbulb,
  MessagesSquare,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { YearState } from "@/state/year-state";

export const START = "/";
export const ASK = "/ask";
export const ACCOUNT = "/account";

export interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** How much is on the page, so the menu doubles as a progress report. */
  count?: (state: YearState) => number;
}

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Your year",
    items: [
      { href: START, label: "Home", Icon: House },
      { href: "/overview", label: "Overview", Icon: LayoutDashboard },
      { href: "/evidence", label: "Evidence", Icon: Files, count: (state) => state.entries.length },
    ],
  },
  {
    title: "Understand it",
    items: [
      {
        href: "/insights",
        label: "Insights",
        Icon: Lightbulb,
        count: (state) => state.analysis?.insights.length ?? 0,
      },
      { href: ASK, label: "Ask", Icon: MessagesSquare, count: (state) => state.turns.length },
    ],
  },
  {
    title: "Use it",
    items: [
      { href: "/plan", label: "Plan", Icon: Target, count: (state) => state.plan?.goals.length ?? 0 },
      { href: "/story", label: "Story", Icon: BookOpenText },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap(({ items }) => items);
