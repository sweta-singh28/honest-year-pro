"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatLongMonth, formatNumber } from "@/lib/format";
import { insightsCiting, MEASURES, peakMonth, THIN_MONTH, totalOf, type Measure } from "@/lib/overview";
import { useYear } from "@/state/year-context";
import { MonthChart } from "./month-chart";
import { ButtonLink, Chip, StrengthLabel } from "./ui";

const MEASURE_LABELS: Record<Measure, string> = { entries: "Entries", hours: "Hours", spend: "Spend" };
const TOP_INSIGHTS = 4;

export function OverviewView() {
  const { entries, profile, analysis, plan } = useYear().state;
  const months = useMemo(() => monthlyStats(entries, profile.year), [entries, profile.year]);
  const insights = analysis?.insights.filter((insight) => insight.status !== "dismissed") ?? [];
  const clearMonths = months.filter((stats) => stats.total >= THIN_MONTH).length;
  const owner = profile.name || (profile.subject === "team" ? "Your team" : "Your year");

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <header className="flex min-h-72 flex-col justify-between gap-8 rounded-card bg-accent p-6 sm:p-10 lg:col-span-2">
        <h1 className="text-lg font-medium">
          {owner}, {profile.year}
        </h1>
        <p className="max-w-3xl text-3xl leading-tight tracking-tight text-balance sm:text-4xl sm:leading-tight">
          {analysis?.headline ?? "Your entries are in. Now see what the year adds up to."}
        </p>
        <div>
          <ButtonLink href="/insights" variant="strong">
            {analysis ? "Read the insights" : "Find insights"}
          </ButtonLink>
        </div>
      </header>

      <dl className="grid auto-rows-fr grid-cols-2 gap-4">
        <Figure label="Entries" value={formatNumber(entries.length)} />
        <Figure label="Hours logged" value={formatNumber(totalOf(months, "hours"))} />
        <Figure label="Spend" value={formatNumber(totalOf(months, "spend"))} />
        <Figure label="Months with enough data" value={`${clearMonths} of 12`} />
      </dl>

      <MonthExplorer months={months} />

      <Panel title="What stands out" href="/insights" linkText="All insights" isLinked={insights.length > 0} isWide>
        {insights.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {insights.slice(0, TOP_INSIGHTS).map((insight) => (
              <li key={insight.id} className="flex flex-col justify-between gap-4 rounded-2xl bg-sunken p-5">
                <p className="text-lg leading-snug">{insight.title}</p>
                <StrengthLabel strength={insight.strength} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyPanel href="/insights" action="Find insights">
            Gemini hasn&apos;t read this year yet.
          </EmptyPanel>
        )}
      </Panel>

      <Panel title={`Plan for ${profile.year + 1}`} href="/plan" linkText="Full plan" isLinked={plan !== null}>
        {plan ? (
          <ul className="space-y-3">
            {plan.goals.map((goal) => (
              <li key={goal.id} className="flex items-start gap-4">
                <span className="rounded-2xl bg-accent-soft px-3 py-2 font-medium">{goal.quarter}</span>
                <div>
                  <p>{goal.title}</p>
                  <p className="text-sm text-muted">
                    {goal.weeklyHours}h a week{goal.isFirstStepDone && ", first step done"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyPanel href="/plan" action="Build a plan">
            Your plan is built from your insights.
          </EmptyPanel>
        )}
      </Panel>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse justify-between gap-4 rounded-card bg-surface p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-3xl tracking-tight whitespace-nowrap tabular-nums">{value}</dd>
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
    <section className="card grid gap-8 lg:col-span-3 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl">Month by month</h2>
          <div role="group" aria-label="Show" className="flex gap-2">
            {available.map((option) => (
              <Chip key={option} isSelected={option === measure} onClick={() => setMeasure(option)}>
                {MEASURE_LABELS[option]}
              </Chip>
            ))}
          </div>
        </div>
        <MonthChart months={months} measure={measure} selectedMonth={selectedMonth} onSelect={setChosenMonth} />
      </div>
      <div aria-live="polite" className="rounded-3xl bg-sunken p-6">
        <h3 className="text-2xl">{formatLongMonth(selectedMonth)}</h3>
        <dl className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-1">
          <MonthFigure label="Entries" value={stats.total} />
          <MonthFigure label="Hours" value={stats.hours} />
          <MonthFigure label="Spend" value={stats.spend} />
        </dl>
        {stats.total < THIN_MONTH && <p className="mt-4 text-sm text-warn">Too little to judge this month by.</p>}
        {related.length > 0 && (
          <div className="mt-5 text-sm">
            <p className="font-medium">Insights that rest on this month</p>
            <ul className="mt-2 space-y-2">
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

function MonthFigure({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-xl tabular-nums">{formatNumber(value)}</dd>
    </div>
  );
}

interface PanelProps {
  title: string;
  href: string;
  linkText: string;
  isLinked: boolean;
  isWide?: boolean;
  children: ReactNode;
}

function Panel({ title, href, linkText, isLinked, isWide = false, children }: PanelProps) {
  return (
    <section className={`card ${isWide ? "lg:col-span-2" : ""}`}>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl">{title}</h2>
        {isLinked && (
          <Link href={href} className="link shrink-0 text-sm">
            {linkText}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyPanel({ href, action, children }: { href: string; action: string; children: string }) {
  return (
    <>
      <p className="mb-5 text-muted">{children}</p>
      <ButtonLink href={href}>{action}</ButtonLink>
    </>
  );
}
