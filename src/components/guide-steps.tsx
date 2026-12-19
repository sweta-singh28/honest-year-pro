import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { APP_NAME } from "@/lib/brand";
import { useAccount } from "@/state/account-context";
import { useImport } from "@/state/use-import";
import { useYear } from "@/state/year-context";
import { ACCOUNT, ACCOUNT_ITEM, NAV_ITEMS, START } from "./nav-items";
import { ErrorMessage } from "./ui";

interface GuideStepsProps {
  title: string;
  pathname: string;
  onOpened?: () => void;
  /** The button that closes the guide. */
  children: ReactNode;
}

/** Every page in the order that tells the whole story. One click opens it with something to look at. */
export function GuideSteps({ title, pathname, onOpened, children }: GuideStepsProps) {
  const { entries } = useYear().state;
  const { isAvailable } = useAccount();
  const { loadSample, isReading, error } = useImport();
  const router = useRouter();
  const steps = isAvailable ? [...NAV_ITEMS, ACCOUNT_ITEM] : NAV_ITEMS;

  const openStep = async (event: MouseEvent, href: string) => {
    const needsSample = entries.length === 0 && href !== START && href !== ACCOUNT;
    if (needsSample) {
      event.preventDefault();
      if (isReading || !(await loadSample())) return;
      router.push(href);
    }
    onOpened?.();
  };

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-medium">{title}</h2>
        {children}
      </div>
      <p className="mt-1 text-sm">{APP_NAME} reads your year and tells you what it really said, with proof.</p>
      <p className="mt-2 text-sm text-muted">Click a step to try it. A made-up sample year loads by itself.</p>
      <ol className="-mx-2 mt-3 space-y-0.5">
        {steps.map(({ href, label, task }, index) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === pathname ? "page" : undefined}
              onClick={(event) => void openStep(event, href)}
              className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-tonal aria-[current=page]:bg-highlight"
            >
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-tonal text-xs font-medium tabular-nums group-hover:bg-surface group-aria-[current=page]:bg-ink group-aria-[current=page]:text-surface"
              >
                {index + 1}
              </span>
              <span className="text-sm leading-snug">
                <span className="block font-medium">{label}</span>
                {task}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}
