import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "./icon-tile";
import type { Tone } from "./kinds";

interface PlanPanelProps {
  title: string;
  note: string;
  Icon: LucideIcon;
  tone: Tone;
  children: ReactNode;
}

export function PlanPanel({ title, note, Icon, tone, children }: PlanPanelProps) {
  return (
    <section className="card">
      <div className="mb-4 flex items-center gap-3">
        <IconTile Icon={Icon} tone={tone} />
        <div>
          <h2 className="text-lg leading-tight font-medium">{title}</h2>
          <p className="text-sm text-muted">{note}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
