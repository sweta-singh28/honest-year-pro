"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatLongMonth, formatNumber } from "@/lib/format";
import { insightsCiting, MEASURES, peakMonth, THIN_MONTH, totalOf, type Measure } from "@/lib/overview";
import type { Insight } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { MonthChart } from "./month-chart";
import { ButtonLink, PageHeader, StrengthLabel } from "./ui";

const MEASURE_LABELS: Record<Measure, string> = { entries: "Entries", hours: "Hours", spend: "Spend" };
const TOP_INSIGHTS = 4;

export function OverviewView() {
  const { entries, profile, analysis, plan } = useYear().state;
  const months = useMemo(() => monthlyStats(entries, profile.year), [entries, profile.year]);
  const insights = analysis?.insights.filter((insight) => insight.status !== "dismissed") ?? [];
  const clearMonths = months.filter((stats) => stats.total >= THIN_MONTH).length;
  const owner = profile.name || (profile.subject === "team" ? "Your team" : "Your year");

  return (
    <>
      <PageHeader title={`${owner}, ${profile.year}`}>
        {analysis?.headline ?? "Your entries are in. Find your insights to see what the year adds up to."}
      </PageHeader>

      <dl className="mb-10 grid grid-cols-2 gap-y-6 border-y border-line py-6 sm:grid-cols-4">
        <Figure label="Entries" value={formatNumber(entries.length)} />
        <Figure label="Hours logged" value={formatNumber(totalOf(months, "hours"))} />
        <Figure label="Spend" value={formatNumber(totalOf(months, "spend"))} />
        <Figure label="Months with enough to judge" value={`${clearMonths} of 12`} />
      </dl>

      <MonthExplorer months={months} />

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <SectionHeading title="What stands out" href="/insights" linkText="All insights" isLinked={insights.length > 0} />
          {insights.length > 0 ? (
            <InsightList insights={insights.slice(0, TOP_INSIGHTS)} />
          ) : (
            <EmptySection href="/insights" action="Find insights">
              Gemini hasn&apos;t read this year yet.
            </EmptySection>
          )}
        </section>
        <section>
          <SectionHeading title={`Plan for ${profile.year + 1}`} href="/plan" linkText="Full plan" isLinked={plan !== null} />
          {plan ? (
            <ul className="divide-y divide-line">
              {plan.goals.map((goal) => (
                <li key={goal.id} className="flex justify-between gap-4 py-3">
                  <div>
                    <p>{goal.title}</p>
                    {goal.isFirstStepDone && <p className="text-sm font-medium">First step done</p>}
                  </div>
                  <span className="shrink-0 text-sm text-muted tabular-nums">
                    {goal.quarter}, {goal.weeklyHours}h a week
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptySection href="/plan" action="Build a plan">
              Your plan is built from your insights.
            </EmptySection>
          )}
        </section>
      </div>
    </>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

/** The chart, plus what the chosen month contains and which insights rest on it. */
function MonthExplorer({ months }: { months: MonthStats[] }) {
  const { entries, analysis } = useYear().state;
  const available = MEASURES.filter((option) => totalOf(months, option) > 0);
  const [measure, setMeasure] = useState<Measure>("entries");
  const [chosenMonth, setChosenMonth] = useState<string | null>(null);
  const selectedMonth = chosenMonth ?? peakMonth(months, measure).month;
  const stats = months.find(({ month }) => month === selectedMonth) ?? months[0];
  const related = insightsCiting(analysis?.insights ?? [], entries, selectedMonth);

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Month by month</h2>
        <div role="group" aria-label="Show" className="flex rounded-md border border-control p-0.5">
          {available.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === measure}
              onClick={() => setMeasure(option)}
              className="min-h-10 rounded px-4 text-sm text-muted hover:text-ink aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-ink"
            >
              {MEASURE_LABELS[option]}
            </button>
          ))}
        </div>
      </div>
      <MonthChart months={months} measure={measure} selectedMonth={selectedMonth} onSelect={setChosenMonth} />
      <div aria-live="polite" className="mt-4 rounded-lg bg-sunken p-5">
        <h3 className="font-semibold">{formatLongMonth(selectedMonth)}</h3>
        <p className="mt-1 text-muted">
          {formatNumber(stats.total)} entries, {formatNumber(stats.hours)} hours logged, {formatNumber(stats.spend)} spent.
          {stats.total < THIN_MONTH && " That is too little to judge this month by."}
        </p>
        {related.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium">Insights that rest on this month</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {related.map((insight) => (
                <li key={insight.id}>{insight.title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

interface SectionHeadingProps {
  title: string;
  href: string;
  linkText: string;
  isLinked: boolean;
}

function SectionHeading({ title, href, linkText, isLinked }: SectionHeadingProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      {isLinked && (
        <Link href={href} className="link text-sm">
          {linkText}
        </Link>
      )}
    </div>
  );
}

function InsightList({ insights }: { insights: Insight[] }) {
  return (
    <ul className="divide-y divide-line">
      {insights.map((insight) => (
        <li key={insight.id} className="py-3">
          <p>{insight.title}</p>
          <StrengthLabel strength={insight.strength} />
        </li>
      ))}
    </ul>
  );
}

function EmptySection({ href, action, children }: { href: string; action: string; children: string }) {
  return (
    <div className="py-5">
      <p className="mb-4 text-muted">{children}</p>
      <ButtonLink href={href}>{action}</ButtonLink>
    </div>
  );
}
