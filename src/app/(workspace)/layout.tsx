import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { AccountProvider } from "@/state/account-context";
import { YearProvider } from "@/state/year-context";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <YearProvider>
      <AccountProvider>
        <AppShell>{children}</AppShell>
      </AccountProvider>
    </YearProvider>
  );
}
