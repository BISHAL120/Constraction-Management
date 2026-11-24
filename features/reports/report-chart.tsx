"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { ChartSpec } from "./builders"

const COLORS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `var(--color-chart-${n})`)
const TICK = { fontSize: 12, fill: "var(--color-text-tertiary)" }

const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)

interface Props {
  spec: ChartSpec
  /** Formats a value for tooltips, given the series it belongs to. */
  format: (value: number, money: boolean, percent: boolean) => string
  label: string
}

function TooltipBox({
  active,
  payload,
  label,
  spec,
  format,
}: {
  active?: boolean
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[]
  label?: string
  spec: ChartSpec
  format: Props["format"]
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border-button-default bg-background-primary-default p-3 text-body-regular text-text-primary shadow-dropdown">
      {label && <p className="mb-1 text-body-medium">{label}</p>}
      <ul className="flex flex-col gap-1">
        {payload.map((p) => {
          const s = spec.series.find((x) => x.key === p.dataKey)
          return (
            <li key={String(p.dataKey) + p.name} className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-text-secondary">{p.name}</span>
              <span className="ms-auto ps-3 tabular-nums">{format(Number(p.value ?? 0), !!s?.money, !!s?.percent)}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Recharts chart (bar, line, area or pie) coloured with the chart tokens, with an HTML legend and table-friendly label. */
export function ReportChart({ spec, format, label }: Props) {
  const money = spec.series.some((s) => s.money)
  const axisFmt = (v: number) => (money ? compact(v) : spec.series.some((s) => s.percent) ? `${v}%` : compact(v))

  return (
    <figure className="flex flex-col gap-3" aria-label={label}>
      <div className="h-64 w-full min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          {spec.kind === "pie" ? (
            <PieChart>
              <Tooltip content={<TooltipBox spec={spec} format={format} />} />
              <Pie
                data={spec.data}
                dataKey={spec.series[0].key}
                nameKey={spec.xKey}
                innerRadius="55%"
                outerRadius="85%"
                paddingAngle={2}
                stroke="none"
              >
                {spec.data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : spec.kind === "line" ? (
            <LineChart data={spec.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-chart-track)" />
              <XAxis dataKey={spec.xKey} tickLine={false} axisLine={false} tick={TICK} tickMargin={8} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} tick={TICK} tickFormatter={axisFmt} width={44} tickCount={5} />
              <Tooltip content={<TooltipBox spec={spec} format={format} />} cursor={{ stroke: "var(--color-chart-cursor)" }} />
              {spec.series.map((s, i) => (
                <Line key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          ) : spec.kind === "area" ? (
            <AreaChart data={spec.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-chart-track)" />
              <XAxis dataKey={spec.xKey} tickLine={false} axisLine={false} tick={TICK} tickMargin={8} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} tick={TICK} tickFormatter={axisFmt} width={44} tickCount={5} />
              <Tooltip content={<TooltipBox spec={spec} format={format} />} cursor={{ stroke: "var(--color-chart-cursor)" }} />
              {spec.series.map((s, i) => (
                <Area
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  type="monotone"
                  stackId={spec.stacked ? "a" : undefined}
                  stroke={COLORS[i % COLORS.length]}
                  fill={COLORS[i % COLORS.length]}
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          ) : (
            <BarChart data={spec.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid vertical={false} stroke="var(--color-chart-track)" />
              <XAxis dataKey={spec.xKey} tickLine={false} axisLine={false} tick={TICK} tickMargin={8} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} tick={TICK} tickFormatter={axisFmt} width={44} tickCount={5} />
              <Tooltip content={<TooltipBox spec={spec} format={format} />} cursor={{ fill: "var(--color-chart-track)", opacity: 0.5 }} />
              {spec.series.map((s, i) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stackId={spec.stacked ? "a" : undefined}
                  fill={COLORS[i % COLORS.length]}
                  radius={spec.stacked ? 0 : [6, 6, 0, 0]}
                  maxBarSize={36}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <figcaption>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption-1-medium text-text-secondary">
          {(spec.kind === "pie" ? spec.data.map((d) => String(d[spec.xKey])) : spec.series.map((s) => s.label)).map((name, i) => (
            <li key={name} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              {name}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
