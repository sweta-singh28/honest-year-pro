import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { AccountProvider } from "@/state/account-context";
import { AskProvider } from "@/state/ask-context";
import { YearProvider } from "@/state/year-context";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <YearProvider>
      <AccountProvider>
        <AskProvider>
          <AppShell>{children}</AppShell>
        </AskProvider>
      </AccountProvider>
    </YearProvider>
  );
}
