"use client";

import { CalendarCheck, Clock, Files, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatLongMonth, formatNumber } from "@/lib/format";
import { insightsCiting, MEASURES, peakMonth, readMeasure, THIN_MONTH, totalOf, type Measure } from "@/lib/overview";
import type { Plan } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { IconTile } from "./icon-tile";
import { InsightTable } from "./insight-table";
import { KindDonut } from "./kind-donut";
import { TONES, type Tone } from "./kinds";
import { MonthChart } from "./month-chart";
import { Sparkline } from "./sparkline";
import { ButtonLink, Chip, PageHeader } from "./ui";
import { YearGrid } from "./year-grid";

const MEASURE_LABELS: Record<Measure, string> = { entries: "Entries", hours: "Hours", spend: "Spend" };

export function OverviewView() {
  const { entries, profile, analysis, plan } = useYear().state;
  const months = useMemo(() => monthlyStats(entries, profile.year), [entries, profile.year]);
  const insights = analysis?.insights.filter((insight) => insight.status !== "dismissed") ?? [];
  const undated = entries.length - totalOf(months, "entries");
  const clearMonths = months.filter((stats) => stats.total >= THIN_MONTH).length;
  const owner = profile.name || (profile.subject === "team" ? "Your team" : "Your year");

  return (
    <>
      <PageHeader
        title={`${owner}, ${profile.year}`}
        actions={<ButtonLink href="/insights">{analysis ? "Read the insights" : "Find insights"}</ButtonLink>}
      >
        {analysis?.headline ?? "Your entries are in. Find your insights to see what the year adds up to."}
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-3 xl:grid-cols-4">
          <MeasureCard
            label="Entries"
            measure="entries"
            months={months}
            Icon={Files}
            tone={TONES.blue}
            extraNote={undated > 0 ? `${formatNumber(undated)} more have no ${profile.year} date` : undefined}
          />
          <MeasureCard label="Hours logged" measure="hours" months={months} Icon={Clock} tone={TONES.green} />
          <MeasureCard label="Spend" measure="spend" months={months} Icon={Wallet} tone={TONES.orange} />
          <NumberCard
            label="Months with enough data"
            value={`${clearMonths} of 12`}
            note={clearMonths === 12 ? "Every month can be judged" : "The rest are too thin to judge"}
            Icon={CalendarCheck}
            tone={TONES.purple}
          >
            <MonthDots months={months} />
          </NumberCard>
        </div>

        <MonthExplorer months={months} />

        <Panel title="What it's built from">
          <KindDonut months={months} />
        </Panel>

        <Panel
          title="What stands out"
          link={insights.length > 0 ? { href: "/insights", text: "View all" } : null}
          isWide
        >
          {insights.length > 0 ? (
            <InsightTable insights={insights} />
          ) : (
            <EmptyPanel href="/insights" action="Find insights">
              Gemini hasn&apos;t read this year yet.
            </EmptyPanel>
          )}
        </Panel>

        <Panel title={`Plan for ${profile.year + 1}`} link={plan ? { href: "/plan", text: "View plan" } : null}>
          {plan ? (
            <PlanSummary plan={plan} />
          ) : (
            <EmptyPanel href="/plan" action="Build a plan">
              Your plan is built from your insights.
            </EmptyPanel>
          )}
        </Panel>

        <div className="min-w-0 lg:col-span-3">
          <YearGrid entries={entries} year={profile.year} />
        </div>
      </div>
    </>
  );
}

function PlanSummary({ plan }: { plan: Plan }) {
  return (
    <>
      <ul className="space-y-2">
        {plan.goals.map((goal) => (
          <li key={goal.id} className="flex items-start gap-3 rounded-xl bg-sunken p-3">
            <span className="rounded-lg bg-accent px-2.5 py-1 text-sm font-medium">{goal.quarter}</span>
            <div>
              <p>{goal.title}</p>
              <p className="text-sm text-muted">
                {goal.weeklyHours}h a week{goal.isFirstStepDone && ", first step done"}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {plan.stopDoing.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-medium">Stop doing</h3>
          <ul className="mt-1 list-outside list-disc space-y-1 pl-5 text-sm text-muted">
            {plan.stopDoing.map((habit) => (
              <li key={habit}>{habit}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

interface NumberCardProps {
  label: string;
  value: string;
  note: string;
  Icon: LucideIcon;
  tone: Tone;
  children: ReactNode;
}

function NumberCard({ label, value, note, Icon, tone, children }: NumberCardProps) {
  return (
    <section className="card flex min-w-0 flex-col gap-4 max-sm:p-4">
      <div className="flex gap-3 max-sm:flex-col sm:items-center">
        <IconTile Icon={Icon} tone={tone} />
        <h2 className="text-sm font-medium">{label}</h2>
      </div>
      <div>
        <p className="text-3xl font-medium tracking-tight tabular-nums">{value}</p>
        <p className="text-sm text-muted">{note}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </section>
  );
}

interface MeasureCardProps {
  label: string;
  measure: Measure;
  months: MonthStats[];
  Icon: LucideIcon;
  tone: Tone;
  extraNote?: string;
}

function MeasureCard({ label, measure, months, Icon, tone, extraNote }: MeasureCardProps) {
  const total = totalOf(months, measure);
  const peak = total === 0 ? "Nothing recorded" : `Highest in ${formatLongMonth(peakMonth(months, measure).month)}`;
  const note = extraNote ? `${peak}. ${extraNote}` : peak;
  return (
    <NumberCard label={label} value={formatNumber(total)} note={note} Icon={Icon} tone={tone}>
      <Sparkline values={months.map((stats) => readMeasure(stats, measure))} tone={tone} />
    </NumberCard>
  );
}

/** Twelve marks, filled for the months that have enough entries. */
function MonthDots({ months }: { months: MonthStats[] }) {
  return (
    <div aria-hidden="true" className="grid h-10 grid-cols-12 items-end gap-1">
      {months.map((stats) => (
        <span
          key={stats.month}
          className={`h-6 rounded-sm ${stats.total >= THIN_MONTH ? "bg-project/60" : "border border-control border-dashed"}`}
        />
      ))}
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
    <section className="card flex flex-col lg:col-span-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">Month by month</h2>
        <div role="group" aria-label="Show" className="flex gap-1.5">
          {available.map((option) => (
            <Chip key={option} isSelected={option === measure} onClick={() => setMeasure(option)}>
              {MEASURE_LABELS[option]}
            </Chip>
          ))}
        </div>
      </div>
      <MonthChart months={months} measure={measure} selectedMonth={selectedMonth} onSelect={setChosenMonth} />
      <div aria-live="polite" className="mt-5 grow rounded-xl bg-sunken p-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-medium">{formatLongMonth(selectedMonth)}</h3>
          <p className="text-sm text-muted">
            {formatNumber(stats.total)} entries, {formatNumber(stats.hours)} hours, {formatNumber(stats.spend)} spent.
            {stats.total < THIN_MONTH && " Too little to judge this month by."}
          </p>
        </div>
        {related.length > 0 && (
          <>
            <p className="mt-3 text-sm font-medium">Insights that rest on this month</p>
            <ul className="mt-1 grid list-outside list-disc gap-x-8 gap-y-1 pl-5 text-sm sm:grid-cols-2">
              {related.map((insight) => (
                <li key={insight.id}>{insight.title}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

interface PanelProps {
  title: string;
  link?: { href: string; text: string } | null;
  isWide?: boolean;
  children: ReactNode;
}

function Panel({ title, link, isWide = false, children }: PanelProps) {
  return (
    <section className={`card flex min-w-0 flex-col ${isWide ? "lg:col-span-2" : ""}`}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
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

function EmptyPanel({ href, action, children }: { href: string; action: string; children: string }) {
  return (
    <div>
      <p className="mb-4 text-muted">{children}</p>
      <ButtonLink href={href} variant="secondary">
        {action}
      </ButtonLink>
    </div>
  );
}
