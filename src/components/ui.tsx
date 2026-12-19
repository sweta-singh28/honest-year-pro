import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { STRENGTHS, type Strength } from "@/lib/types";
import { OrbitMark } from "./orbit-mark";

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-center text-sm font-medium transition-colors [&>svg]:size-4.5 disabled:cursor-not-allowed disabled:opacity-60";
const BUTTON_STYLES = {
  primary: "bg-ink text-surface hover:bg-ink/85",
  secondary: "bg-tonal text-ink hover:bg-line",
  /** For use on the page background. */
  light: "bg-surface text-ink hover:bg-sunken",
  /** The main action on a dark card. */
  bright: "bg-highlight text-ink hover:bg-highlight/85",
  quiet: "text-muted hover:bg-tonal hover:text-ink",
  danger: "bg-danger text-surface hover:bg-danger/85",
} as const;

export type ButtonVariant = keyof typeof BUTTON_STYLES;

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

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

export function ButtonLink({ variant = "primary", children, ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={`${BUTTON_BASE} ${BUTTON_STYLES[variant]}`}>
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
      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-tonal px-4 py-1.5 text-left text-sm font-medium transition-colors hover:bg-line disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:bg-ink aria-pressed:text-surface [&>svg]:size-4"
    >
      {children}
    </button>
  );
}

interface PageHeaderProps {
  title: string;
  /** Buttons that belong to the whole page. */
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, actions, children }: PageHeaderProps) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl leading-tight font-medium sm:text-4xl">{title}</h1>
        {children && <p className="mt-1 text-muted">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function ErrorMessage({ children }: { children: string | null }) {
  return <div role="alert">{children && <p className="mt-3 text-sm font-medium text-danger">{children}</p>}</div>;
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-card bg-accent-soft px-5 py-4">{children}</div>;
}

/** Announces long waits to everyone, including people using a screen reader. */
export function Progress({ isActive, children }: { isActive: boolean; children: string }) {
  return (
    <div role="status">
      {isActive && (
        <p className="mt-4 flex items-center gap-3 font-medium">
          <OrbitMark className="size-7" isBusy />
          {children}
        </p>
      )}
    </div>
  );
}

const STRENGTH_STYLES: Record<Strength, { label: string; className: string }> = {
  strong: { label: "Strong", className: "bg-accent-soft text-accent-strong" },
  moderate: { label: "Moderate", className: "bg-tonal text-ink" },
  thin: { label: "Thin", className: "bg-expense/14 text-warn" },
};
const METER_HEIGHTS = ["h-1.5", "h-2.5", "h-3.5"];

/** One, two or three filled bars beside the words, so strong and thin are easy to tell apart at a glance. */
export function StrengthLabel({ strength }: { strength: Strength }) {
  const level = STRENGTHS.indexOf(strength);
  const { label, className } = STRENGTH_STYLES[strength];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap ${className}`}
    >
      <span aria-hidden="true" className="flex items-end gap-0.5">
        {METER_HEIGHTS.map((height, position) => (
          <span
            key={height}
            className={`w-1 rounded-sm bg-current ${height} ${position <= level ? "" : "opacity-25"}`}
          />
        ))}
      </span>
      {label} <span className="sr-only">evidence</span>
    </span>
  );
}
