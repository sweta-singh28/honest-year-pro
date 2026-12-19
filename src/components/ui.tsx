import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Strength } from "@/lib/types";

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60";
const BUTTON_STYLES = {
  primary: "bg-accent text-ink hover:bg-accent-strong",
  secondary: "border border-control bg-surface text-ink hover:bg-sunken",
} as const;

type ButtonVariant = keyof typeof BUTTON_STYLES;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="mb-8 max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">{children}</p>
    </header>
  );
}

export function ErrorMessage({ children }: { children: string | null }) {
  return (
    <div role="alert">{children && <p className="mt-3 text-sm font-medium text-danger">{children}</p>}</div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-md bg-accent-soft px-4 py-3 text-sm">{children}</div>;
}

/** Announces long waits to everyone, including people using a screen reader. */
export function Progress({ isActive, children }: { isActive: boolean; children: string }) {
  return (
    <div role="status">
      {isActive && (
        <div className="mt-4 max-w-sm">
          <p className="text-sm text-muted">{children}</p>
          <div className="mt-2 h-1 overflow-hidden rounded-sm bg-line">
            <div className="h-full w-1/3 animate-slide bg-accent-strong" />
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

export function StrengthLabel({ strength }: { strength: Strength }) {
  return (
    <span className={`text-sm font-medium ${strength === "thin" ? "text-warn" : "text-ink"}`}>
      {STRENGTH_LABELS[strength]}
    </span>
  );
}
