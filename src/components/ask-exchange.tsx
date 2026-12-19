import type { ReactNode } from "react";

/** One question on the right, and whatever came back for it on the left. */
export function AskExchange({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="ml-auto w-fit max-w-[85%] rounded-card rounded-br-md bg-ink px-5 py-3 font-medium tracking-normal break-words text-surface">
        {question}
      </h2>
      <div className="card mt-4">{children}</div>
    </div>
  );
}
