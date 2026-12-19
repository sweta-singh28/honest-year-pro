import { MessageCircleQuestionMark } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "./icon-tile";

/** One question, with whatever came back for it underneath. */
export function AskExchange({ question, children }: { question: string; children: ReactNode }) {
  return (
    <div className="card sm:p-7">
      <div className="flex items-center gap-3">
        <IconTile Icon={MessageCircleQuestionMark} />
        <h2 className="min-w-0 wrap-break-word text-muted">{question}</h2>
      </div>
      {children}
    </div>
  );
}
