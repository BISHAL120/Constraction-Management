"use client"

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { RiBarChartBoxLine } from "@remixicon/react"
import { Meter } from "@/components/base/meter/meter"
import { EmptyState } from "@/features/shared/empty-state"
import { formatCurrency } from "@/features/shared/format"
import { DashCard } from "./dash-card"
import type { DashboardData } from "./dashboard-view"

const PALETTE = [
  "var(--color-chart-6)",
  "var(--color-chart-3)",
  "var(--color-chart-1)",
  "var(--color-chart-8)",
  "var(--color-chart-5)",
  "var(--color-chart-7)",
  "var(--color-chart-4)",
  "var(--color-chart-9)",
]

const tick = { fill: "var(--color-text-tertiary)", fontSize: 12 }

interface TipProps {
  active?: boolean
  label?: string
  payload?: { name?: string; value?: number; color?: string; payload?: { name?: string } }[]
}

function ChartTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border-button-default bg-background-primary-default px-3 py-2 shadow-dropdown">
      {(label ?? payload[0].payload?.name) && (
        <p className="mb-1 text-caption-1-semibold text-text-primary">{label ?? payload[0].payload?.name}</p>
      )}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-caption-1-medium text-text-secondary">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="text-text-primary">{formatCurrency(p.value ?? 0)}</span>
        </p>
      ))}
    </div>
  )
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5 text-caption-1-medium text-text-secondary">
          <span className="size-2 rounded-full" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}

const tone = (pct: number) => (pct >= 90 ? "error" : pct >= 75 ? "warning" : "accent")

export function ChartsSection({ data }: { data: DashboardData }) {
  const hasSeries = data.series.some((b) => b.revenue || b.expenses)
  const totalCat = data.expenseByCategory.reduce((a, c) => a + c.value, 0)

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-3">
      <DashCard
        title="Revenue vs expenses"
        description={data.weekly ? "Weekly, from invoices issued and expenses recorded" : "Monthly, from invoices issued and expenses recorded"}
        className="xl:col-span-2"
      >
        {hasSeries ? (
          <>
            <Legend items={[{ label: "Billed", color: PALETTE[0] }, { label: "Expenses", color: PALETTE[1] }]} />
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.series} margin={{ top: 4, right: 4, left: -8, bottom: 0 }} barGap={4}>
                  <CartesianGrid vertical={false} stroke="var(--color-separator-border)" strokeDasharray="4 4" />
                  <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis tick={tick} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => formatCurrency(v, { compact: true })} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: "var(--color-chart-track)", opacity: 0.5 }} />
                  <Bar dataKey="revenue" name="Billed" fill={PALETTE[0]} radius={[6, 6, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="expenses" name="Expenses" fill={PALETTE[1]} radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <EmptyState icon={RiBarChartBoxLine} title="No financial activity in this range" description="Pick a longer date range." />
        )}
      </DashCard>

      <DashCard title="Expenses by category" description="Share of recorded spend">
        {totalCat > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="mx-auto h-44 w-full max-w-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<ChartTip />} />
                  <Pie data={data.expenseByCategory} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="var(--color-background-primary-default)" strokeWidth={2}>
                    {data.expenseByCategory.map((c, i) => (
                      <Cell key={c.name} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="flex flex-col gap-1.5">
              {data.expenseByCategory.map((c, i) => (
                <li key={c.name} className="flex items-center justify-between gap-2 text-body-2-regular">
                  <span className="flex min-w-0 items-center gap-2 text-text-secondary">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="shrink-0 text-text-primary tabular-nums">
                    {formatCurrency(c.value, { compact: true })} <span className="text-text-tertiary">({Math.round((c.value / totalCat) * 100)}%)</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyState icon={RiBarChartBoxLine} title="No expenses in this range" />
        )}
      </DashCard>

      <DashCard title="Budget utilisation" description="Spent vs budget by site" className="xl:col-span-2">
        {data.siteBudget.length ? (
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {data.siteBudget.map((s) => (
              <Meter
                key={s.name}
                aria-label={`${s.name} budget used`}
                label={s.name}
                value={Math.min(s.pct, 100)}
                valueLabel={`${s.pct}%`}
                tone={tone(s.pct)}
                description={`${formatCurrency(s.spent, { compact: true })} of ${formatCurrency(s.budget, { compact: true })}`}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={RiBarChartBoxLine} title="No sites with budgets yet" />
        )}
      </DashCard>

      <DashCard title="Project progress" description="Projects in progress">
        {data.projectProgress.length ? (
          <div className="flex flex-col gap-4">
            {data.projectProgress.map((p) => (
              <Meter key={p.id} aria-label={`${p.name} progress`} label={p.name} value={p.progress} valueLabel={`${p.progress}%`} />
            ))}
          </div>
        ) : (
          <EmptyState icon={RiBarChartBoxLine} title="No projects in progress" />
        )}
      </DashCard>
    </div>
  )
}
