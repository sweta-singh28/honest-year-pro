import type { ReactNode } from "react";
import { IconTile } from "./icon-tile";
import { INSIGHT_KIND_STYLES } from "./insight-kinds";

interface InsightCardIntroProps {
  action: ReactNode;
  /** Progress and errors, which belong right under the button. */
  children: ReactNode;
}

/** Says what will be looked for before anything has been found. */
export function InsightCardIntro({ action, children }: InsightCardIntroProps) {
  return (
    <>
      <section className="flex flex-col items-center rounded-card bg-accent px-5 py-12 text-center sm:py-16">
        <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">What did this year really say?</h1>
        <p className="mt-3 mb-7 max-w-2xl text-lg">
          Gemini reads your entries together and shows you the ones each insight rests on.
        </p>
        {action}
        {children}
      </section>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {INSIGHT_KIND_STYLES.map(({ kind, title, meaning, Icon, tone }) => (
          <li key={kind} className="card flex items-center gap-4">
            <IconTile Icon={Icon} tone={tone} />
            <div>
              <h2 className="font-medium">{title}</h2>
              <p className="text-sm text-muted">{meaning}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
