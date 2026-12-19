import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { STRENGTHS, type Strength } from "@/lib/types";

/** Pills that tighten while pressed, so every tap gets a physical answer. */
const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center rounded-3xl px-6 py-2 text-center text-sm font-medium transition-[background-color,border-radius] duration-200 ease-emphasized active:rounded-xl disabled:cursor-not-allowed disabled:opacity-60";
const BUTTON_STYLES = {
  primary: "bg-accent text-ink hover:bg-accent-strong",
  secondary: "bg-tonal text-ink hover:bg-accent-soft",
  /** For use on a yellow surface. */
  strong: "bg-ink text-surface hover:bg-ink/85",
} as const;

type ButtonVariant = keyof typeof BUTTON_STYLES;

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  isBusy?: boolean;
}

export function Button({ variant = "primary", isBusy = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
      className={`${BUTTON_BASE} ${BUTTON_STYLES[variant]}`}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  children: ReactNode;
}

export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link href={href} className={`${BUTTON_BASE} ${BUTTON_STYLES[variant]}`}>
      {children}
    </Link>
  );
}

interface ChipProps extends ComponentProps<"button"> {
  /** Leave out for a chip that does something instead of switching on and off. */
  isSelected?: boolean;
}

export function Chip({ isSelected, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      {...props}
      aria-pressed={isSelected}
      className="min-h-10 rounded-3xl border border-control/50 bg-surface px-4 py-1.5 text-left text-sm transition-colors hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:font-medium disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

interface PageHeaderProps {
  title: string;
  isOnYellow?: boolean;
  children: ReactNode;
}

export function PageHeader({ title, isOnYellow = false, children }: PageHeaderProps) {
  return (
    <header className="mb-8 max-w-3xl">
      <h1 className="text-4xl tracking-tight sm:text-5xl sm:leading-tight">{title}</h1>
      <p className={`mt-3 text-lg ${isOnYellow ? "" : "text-muted"}`}>{children}</p>
    </header>
  );
}

export function ErrorMessage({ children }: { children: string | null }) {
  return <div role="alert">{children && <p className="mt-3 text-sm font-medium text-danger">{children}</p>}</div>;
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl bg-accent-soft px-5 py-4">{children}</div>;
}

/** Announces long waits to everyone, including people using a screen reader. */
export function Progress({ isActive, children }: { isActive: boolean; children: string }) {
  return (
    <div role="status">
      {isActive && (
        <div className="mt-5 max-w-sm">
          <p className="text-sm">{children}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-tonal">
            <div className="h-full w-1/3 animate-slide rounded-full bg-accent-strong" />
          </div>
        </div>
      )}
    </div>
  );
}

const STRENGTH_LABELS: Record<Strength, string> = {
  strong: "Strong evidence",
  moderate: "Moderate evidence",
  thin: "Thin evidence",
};
const METER_HEIGHTS = ["h-1.5", "h-2.5", "h-3.5"];

/** One, two or three filled bars beside the words, so strong and thin are easy to tell apart at a glance. */
export function StrengthLabel({ strength }: { strength: Strength }) {
  const level = STRENGTHS.indexOf(strength);
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${strength === "thin" ? "text-warn" : ""}`}>
      <span aria-hidden="true" className="flex items-end gap-0.5">
        {METER_HEIGHTS.map((height, position) => (
          <span
            key={height}
            className={`w-1.5 rounded-sm ${height} ${position <= level ? "bg-current" : "bg-tonal"}`}
          />
        ))}
      </span>
      {STRENGTH_LABELS[strength]}
    </span>
  );
}
