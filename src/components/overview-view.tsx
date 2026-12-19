"use client";

import { CalendarCheck, Clock, Files, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { monthlyStats, type MonthStats } from "@/lib/evidence";
import { formatLongMonth, formatMonth, formatNumber } from "@/lib/format";
import { insightsCiting, MEASURES, peakMonth, readMeasure, THIN_MONTH, totalOf, type Measure } from "@/lib/overview";
import type { Plan } from "@/lib/types";
import { useYear } from "@/state/year-context";
import { AskField } from "./ask-field";
import { InsightList } from "./insight-list";
import { KindRing } from "./kind-ring";
import { MonthChart } from "./month-chart";
import { ASK } from "./nav-items";
import { SparkBars } from "./spark-bars";
import { ButtonLink, Chip, PageHeader } from "./ui";
import { YearGrid } from "./year-grid";

const TOP_INSIGHTS = 4;
const MEASURE_LABELS: Record<Measure, string> = { entries: "Entries", hours: "Hours", spend: "Spend" };

export function OverviewView() {
  const { entries, profile, analysis, plan } = useYear().state;
  const router = useRouter();
  const months = useMemo(() => monthlyStats(entries, profile.year), [entries, profile.year]);
  const insights = analysis?.insights.filter((insight) => insight.status !== "dismissed") ?? [];
  const undated = entries.length - totalOf(months, "entries");
  const clearMonths = months.filter((stats) => stats.total >= THIN_MONTH).length;
  const owner = profile.name ? `${profile.name}'s` : "Your";

  return (
    <>
      <PageHeader
        title={`${owner} ${profile.year}`}
        actions={
          <div className="w-[min(26rem,calc(100vw-1.5rem))]">
            <AskField label={`Ask anything about ${profile.year}`} onAsk={() => router.push(ASK)} />
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <section className="hero flex min-h-60 flex-col justify-between gap-8 p-5 sm:p-7 lg:col-span-2">
          <h2 className="max-w-xl text-2xl leading-tight font-medium sm:text-3xl">
            {analysis?.headline ?? `Ready to hear what ${profile.year} really said?`}
          </h2>
          <div>
            <ButtonLink href="/insights" variant="bright">
              {analysis ? "Read the insights" : "Find insights"}
            </ButtonLink>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <MeasureCard
            label="Entries"
            measure="entries"
            months={months}
            Icon={Files}
            extraNote={undated > 0 ? `${formatNumber(undated)} undated` : undefined}
          />
          <MeasureCard label="Hours logged" measure="hours" months={months} Icon={Clock} isLoud />
          <MeasureCard label="Spend" measure="spend" months={months} Icon={Wallet} />
          <NumberCard label="Months with enough data" value={`${clearMonths}/12`} Icon={CalendarCheck}>
            <MonthDots months={months} />
          </NumberCard>
        </div>

        <MonthExplorer months={months} />

        <Panel title="Made from" isDark>
          <KindRing months={months} />
        </Panel>

        <Panel
          title="What stands out"
          link={insights.length > 0 ? { href: "/insights", text: `View all ${insights.length}` } : null}
          isWide
        >
          {insights.length > 0 ? (
            <InsightList insights={insights.slice(0, TOP_INSIGHTS)} />
          ) : (
            <EmptyPanel href="/insights" action="Find insights">
              Gemini hasn&apos;t read this year yet.
            </EmptyPanel>
          )}
        </Panel>

        <Panel title={`Plan for ${profile.year + 1}`} link={plan ? { href: "/plan", text: "View plan" } : null} isWide>
          {plan ? (
            <PlanSummary plan={plan} />
          ) : (
            <EmptyPanel href="/plan" action="Build a plan">
              Built from your insights.
            </EmptyPanel>
          )}
        </Panel>

        <div className="min-w-0 lg:col-span-4">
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
            <span className="w-11 rounded-full bg-highlight py-1 text-center text-sm font-medium">{goal.quarter}</span>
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
  note?: string;
  Icon: LucideIcon;
  isLoud?: boolean;
  /** The small chart beside the icon. */
  children: ReactNode;
}

function NumberCard({ label, value, note, Icon, isLoud = false, children }: NumberCardProps) {
  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card p-4 ${isLoud ? "bg-highlight" : "bg-surface"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <Icon aria-hidden="true" className="size-5 shrink-0 max-sm:hidden" strokeWidth={1.75} />
        {children}
      </div>
      <div>
        <p className="text-3xl font-medium tracking-tight tabular-nums">{value}</p>
        <h2 className="text-sm font-medium tracking-normal">{label}</h2>
        {note && <p className={`text-sm ${isLoud ? "" : "text-muted"}`}>{note}</p>}
      </div>
    </section>
  );
}

interface MeasureCardProps {
  label: string;
  measure: Measure;
  months: MonthStats[];
  Icon: LucideIcon;
  isLoud?: boolean;
  extraNote?: string;
}

function MeasureCard({ label, measure, months, Icon, isLoud, extraNote }: MeasureCardProps) {
  const total = totalOf(months, measure);
  const peak = total === 0 ? "Nothing recorded" : `Peak in ${formatMonth(peakMonth(months, measure).month)}`;
  const note = extraNote ? `${peak}, ${extraNote}` : peak;
  return (
    <NumberCard label={label} value={formatNumber(total)} note={note} Icon={Icon} isLoud={isLoud}>
      <SparkBars values={months.map((stats) => readMeasure(stats, measure))} />
    </NumberCard>
  );
}

/** Twelve dots, filled for the months that have enough entries. */
function MonthDots({ months }: { months: MonthStats[] }) {
  return (
    <div aria-hidden="true" className="grid h-9 w-24 grid-cols-6 content-end gap-1.5">
      {months.map((stats) => (
        <span
          key={stats.month}
          className={`aspect-square rounded-full ${stats.total >= THIN_MONTH ? "bg-ink" : "border border-control border-dashed"}`}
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
    <section className="card flex min-w-0 flex-col lg:col-span-3">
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
      <div aria-live="polite" className="mt-4 grow rounded-xl bg-sunken p-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-medium">{formatLongMonth(selectedMonth)}</h3>
          <p className="text-sm text-muted">
            {formatNumber(stats.total)} entries, {formatNumber(stats.hours)} hours, {formatNumber(stats.spend)} spent
            {stats.total < THIN_MONTH && ". Too little to judge this month by."}
          </p>
        </div>
        {related.length > 0 && (
          <>
            <p className="mt-3 text-sm font-medium">Behind these insights</p>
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
  isDark?: boolean;
  children: ReactNode;
}

function Panel({ title, link, isWide = false, isDark = false, children }: PanelProps) {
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
