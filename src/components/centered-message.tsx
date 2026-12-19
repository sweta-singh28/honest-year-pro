import type { ReactNode } from "react";
import { OrbitMark } from "./orbit-mark";

interface CenteredMessageProps {
  title: string;
  text: string;
  /** What to do next, so no page is a dead end. */
  children: ReactNode;
}

export function CenteredMessage({ title, text, children }: CenteredMessageProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center py-16 text-center sm:py-24">
      <OrbitMark className="size-16" />
      <h1 className="mt-6 text-3xl leading-tight font-medium sm:text-5xl">{title}</h1>
      <p className="mt-3 mb-7 text-lg text-muted">{text}</p>
      {children}
    </div>
  );
}
