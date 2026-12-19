import type { Quarter } from "@/lib/types";

interface QuarterStyle {
  months: string;
  solid: string;
  soft: string;
}

export const QUARTER_STYLES: Record<Quarter, QuarterStyle> = {
  Q1: { months: "Jan to Mar", solid: "bg-journal", soft: "bg-journal-soft" },
  Q2: { months: "Apr to Jun", solid: "bg-highlight", soft: "bg-highlight" },
  Q3: { months: "Jul to Sep", solid: "bg-expense", soft: "bg-expense-soft" },
  Q4: { months: "Oct to Dec", solid: "bg-project", soft: "bg-project-soft" },
};
