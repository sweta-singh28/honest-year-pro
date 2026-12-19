import type { ReactNode } from "react";
import { YearMark } from "./year-mark";

interface CenteredMessageProps {
  title: ReactNode;
  text: string;
  /** What to do next, so no page is a dead end. */
  children: ReactNode;
}

export function CenteredMessage({ title, text, children }: CenteredMessageProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center py-16 text-center sm:py-24">
      <YearMark className="size-20" />
      <h1 className="mt-8 text-4xl leading-tight font-medium tracking-tighter sm:text-6xl">{title}</h1>
      <p className="mt-3 mb-8 text-lg text-ink/80">{text}</p>
      {children}
    </div>
  );
}
