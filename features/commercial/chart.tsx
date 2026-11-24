"use client"

import type { ReactNode } from "react"
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const CHARTS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)", "var(--color-chart-6)", "var(--color-chart-7)", "var(--color-chart-8)"]
export const chartColor = (i: number) => CHARTS[i % CHARTS.length]

const axis = { fontSize: 12, fill: "var(--color-text-secondary)" }
const tip = {
  contentStyle: {
    background: "var(--color-background-primary-default)",
    border: "1px solid var(--color-border-button-default)",
    borderRadius: 12,
    fontSize: 12,
  },
}

export function ChartBox({ children, height = 240 }: { children: ReactNode; height?: number }) {
  return <div style={{ height }} className="w-full min-w-0">{children}</div>
}

export function SimpleBar({
  data, xKey, yKey, format, colorByIndex, height,
}: { data: Record<string, string | number>[]; xKey: string; yKey: string; format?: (n: number) => string; colorByIndex?: boolean; height?: number }) {
  return (
    <ChartBox height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border-button-default)" />
          <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} interval={0} />
          <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => (format ? format(Number(v)) : String(v))} />
          <Tooltip {...tip} formatter={(v) => (format ? format(Number(v)) : String(v))} cursor={{ fill: "var(--color-background-secondary-default)" }} />
          <Bar dataKey={yKey} radius={[8, 8, 0, 0]} fill={chartColor(0)}>
            {colorByIndex && data.map((_, i) => <Cell key={i} fill={chartColor(i)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartBox>
  )
}

export function SimpleLine({
  data, xKey, lines, format, height,
}: { data: Record<string, string | number>[]; xKey: string; lines: { key: string; name: string }[]; format?: (n: number) => string; height?: number }) {
  return (
    <ChartBox height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border-button-default)" />
          <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => (format ? format(Number(v)) : String(v))} />
          <Tooltip {...tip} formatter={(v) => (format ? format(Number(v)) : String(v))} />
          {lines.map((l, i) => (
            <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={chartColor(i)} strokeWidth={2} dot={{ r: 3 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartBox>
  )
}
