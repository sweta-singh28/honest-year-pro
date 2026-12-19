import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { YearProvider } from "@/state/year-context";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <YearProvider>
      <AppShell>{children}</AppShell>
    </YearProvider>
  );
}
