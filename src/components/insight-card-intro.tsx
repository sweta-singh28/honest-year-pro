import type { ReactNode } from "react";
import { IconTile } from "./icon-tile";
import { INSIGHT_KIND_STYLES } from "./insight-kinds";
import { Accent } from "./ui";

interface InsightCardIntroProps {
  action: ReactNode;
  /** Progress and errors, which belong right under the button. */
  children: ReactNode;
}

/** Says what will be looked for before anything has been found. */
export function InsightCardIntro({ action, children }: InsightCardIntroProps) {
  return (
    <div className="stagger">
      <section className="ember flex min-h-96 flex-col items-start justify-end p-6 sm:p-12">
        <h1 className="max-w-3xl text-4xl leading-none font-medium tracking-tighter sm:text-7xl">
          What did this year <Accent>really</Accent> say?
        </h1>
        <p className="mt-5 mb-8 max-w-xl text-xl">Every insight comes with the entries that prove it.</p>
        {action}
        {children}
      </section>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {INSIGHT_KIND_STYLES.map(({ kind, title, meaning, Icon, tone }) => (
          <li key={kind} className="card flex items-center gap-4">
            <IconTile Icon={Icon} tone={tone} />
            <div>
              <h2 className="text-lg font-medium">{title}</h2>
              <p className="text-sm text-muted">{meaning}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
