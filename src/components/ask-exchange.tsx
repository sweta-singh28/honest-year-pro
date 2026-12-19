import type { ReactNode } from "react";

/** One question on the right, and whatever came back for it on the left. */
export function AskExchange({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="ml-auto w-fit max-w-[85%] rounded-card rounded-br-md bg-accent-soft px-5 py-3 break-words">
        {question}
      </h2>
      <div className="card mt-4">{children}</div>
    </div>
  );
}
