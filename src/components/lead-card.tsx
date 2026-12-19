import type { ReactNode } from "react";
import { YearOrbit } from "./art";

interface LeadCardProps {
  title: string;
  /** The main action of the page. */
  children?: ReactNode;
}

/** The green card every page starts with: one headline and one thing to do. */
export function LeadCard({ title, children }: LeadCardProps) {
  return (
    <section className="hero relative flex flex-col items-start justify-end overflow-hidden p-6 sm:min-h-72 sm:p-9">
      <YearOrbit className="absolute -top-4 right-4 size-80 max-lg:hidden" />
      <h1 className="relative max-w-2xl text-2xl leading-tight font-medium sm:text-4xl">{title}</h1>
      {children && <div className="relative mt-6 w-full max-w-2xl">{children}</div>}
    </section>
  );
}
