import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { STRENGTHS, type Strength } from "@/lib/types";

/** Pills that tighten while pressed, so every tap gets a physical answer. */
const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-3xl px-5 py-2 text-center text-sm font-medium transition-[background-color,border-radius] duration-200 ease-emphasized active:rounded-xl [&>svg]:size-4.5 disabled:cursor-not-allowed disabled:opacity-60";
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
      className="inline-flex min-h-10 items-center gap-2 rounded-3xl border border-line bg-surface px-4 py-1.5 text-left text-sm [&>svg]:size-4 transition-colors hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:font-medium disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

interface PageHeaderProps {
  title: string;
  /** Buttons that belong to the whole page. */
  actions?: ReactNode;
  children: ReactNode;
}

export function PageHeader({ title, actions, children }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-muted">{children}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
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

const STRENGTH_STYLES: Record<Strength, { label: string; className: string }> = {
  strong: { label: "Strong evidence", className: "bg-calendar/10 text-[#0d652d]" },
  moderate: { label: "Moderate evidence", className: "bg-accent-soft text-[#6b4b00]" },
  thin: { label: "Thin evidence", className: "bg-expense/12 text-warn" },
};
const METER_HEIGHTS = ["h-1.5", "h-2.5", "h-3.5"];

/** One, two or three filled bars beside the words, so strong and thin are easy to tell apart at a glance. */
export function StrengthLabel({ strength }: { strength: Strength }) {
  const level = STRENGTHS.indexOf(strength);
  const { label, className } = STRENGTH_STYLES[strength];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-3xl px-3 py-1 text-sm font-medium whitespace-nowrap ${className}`}
    >
      <span aria-hidden="true" className="flex items-end gap-0.5">
        {METER_HEIGHTS.map((height, position) => (
          <span
            key={height}
            className={`w-1 rounded-sm bg-current ${height} ${position <= level ? "" : "opacity-25"}`}
          />
        ))}
      </span>
      {label}
    </span>
  );
}
