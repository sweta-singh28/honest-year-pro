export const START = "/";
export const ASK = "/ask";
export const ACCOUNT = "/account";

export interface NavItem {
  href: string;
  label: string;
  /** What to try there, for the guide. */
  task: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: START, label: "Home", task: "Add a note, photo or file" },
  { href: "/overview", label: "Overview", task: "Click any month" },
  { href: "/evidence", label: "Entries", task: "Mark something private" },
  { href: "/insights", label: "Insights", task: "Find them, then disagree" },
  { href: ASK, label: "Ask", task: "Ask, then check the proof" },
  { href: "/plan", label: "Plan", task: "Plan next year from insights" },
  { href: "/story", label: "Story", task: "Write one, secrets left out" },
];

export const ACCOUNT_ITEM: NavItem = {
  href: ACCOUNT,
  label: "Account",
  task: "Save it and share a link",
};
