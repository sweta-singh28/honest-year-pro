import Link from "next/link";
import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  link?: { href: string; text: string } | null;
  isWide?: boolean;
  isDark?: boolean;
  children: ReactNode;
}

/** One card of a page built from a four-column grid. */
export function Panel({ title, link, isWide = false, isDark = false, children }: PanelProps) {
  return (
    <section className={`card flex min-w-0 flex-col ${isWide ? "lg:col-span-2" : ""} ${isDark ? "night" : ""}`}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-medium">{title}</h2>
        {link && (
          <Link href={link.href} className="link shrink-0 text-sm">
            {link.text}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
