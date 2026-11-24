"use client"

import { useMemo, useState } from "react"
import { addDays, format, parseISO, startOfMonth } from "date-fns"
import { RiCalendarScheduleLine } from "@remixicon/react"
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control"
import { Switch } from "@/components/base/switch/switch"
import { useProjectTasks, useProjects } from "@/lib/store"
import { useTaskMeta } from "@/lib/store/core"
import { daysBetween, fmtDate, todayISO } from "@/features/core-kit/format"
import { Empty, SectionCard } from "@/features/core-kit/ui"
import { ProjectTaskStatus, type ProjectTask } from "@/types/projects"
import { TaskDrawer, TaskFormDialog } from "./task-dialogs"

const ROW_H = 40
const HEAD_H = 52

const BAR: Record<ProjectTaskStatus, string> = {
  [ProjectTaskStatus.Issued]: "bg-chart-6",
  [ProjectTaskStatus.InProgress]: "bg-chart-8",
  [ProjectTaskStatus.Completed]: "bg-chart-7",
  [ProjectTaskStatus.Cancelled]: "bg-chart-neutral",
}

type Row =
  | { kind: "milestone"; id: string; label: string; date: string; status: string }
  | { kind: "task"; id: string; label: string; start: string; end: string; task: ProjectTask; progress: number; deps: string[] }

/** Timeline built from tasks and milestones, with dependency arrows and a critical-path highlight. */
export function ProjectGantt({ projectId }: { projectId: string }) {
  const project = useProjects((s) => s.items.find((p) => p.id === projectId))
  const { items: allTasks } = useProjectTasks()
  const { items: meta } = useTaskMeta()
  const [zoom, setZoom] = useState<"week" | "month">("month")
  const [critical, setCritical] = useState(true)
  const [openId, setOpenId] = useState<string | null>(null)
  const [editing, setEditing] = useState<ProjectTask | undefined>()
  const [formOpen, setFormOpen] = useState(false)

  const ppd = zoom === "week" ? 28 : 12

  const model = useMemo(() => {
    if (!project) return null
    const tasks = allTasks.filter((t) => t.projectId === projectId)
    const taskRows: Row[] = tasks
      .map((t) => {
        const m = meta.find((x) => x.id === t.id)
        const start = m?.startDate ?? t.createdDate
        const end = t.dueDate >= start ? t.dueDate : start
        const subs = m?.subtasks ?? []
        const progress =
          t.status === ProjectTaskStatus.Completed
            ? 100
            : subs.length > 0
              ? Math.round((subs.filter((s) => s.done).length / subs.length) * 100)
              : t.status === ProjectTaskStatus.InProgress
                ? 40
                : 0
        return { kind: "task" as const, id: t.id, label: t.title, start, end, task: t, progress, deps: m?.dependsOn ?? [] }
      })
      .sort((a, b) => a.start.localeCompare(b.start))
    const msRows: Row[] = project.milestones
      .map((m) => ({ kind: "milestone" as const, id: m.id, label: m.name, date: m.dueDate, status: m.status }))
      .sort((a, b) => a.date.localeCompare(b.date))
    const rows = [...msRows, ...taskRows]
    if (rows.length === 0) return { rows, from: todayISO(), days: 0, critical: new Set<string>() }

    const dates = [
      project.startDate,
      project.expectedEndDate,
      ...taskRows.flatMap((r) => (r.kind === "task" ? [r.start, r.end] : [])),
      ...msRows.flatMap((r) => (r.kind === "milestone" ? [r.date] : [])),
    ].filter(Boolean)
    const min = dates.reduce((a, b) => (a < b ? a : b))
    const max = dates.reduce((a, b) => (a > b ? a : b))
    const from = format(startOfMonth(addDays(parseISO(min), -2)), "yyyy-MM-dd")
    const days = daysBetween(from, max) + 14

    // Critical path: the dependency chain that finishes last.
    const byId = new Map(taskRows.flatMap((r) => (r.kind === "task" ? [[r.id, r] as const] : [])))
    const set = new Set<string>()
    let cur = [...byId.values()].sort((a, b) => b.end.localeCompare(a.end))[0]
    while (cur) {
      set.add(cur.id)
      const preds = cur.deps.map((d) => byId.get(d)).filter((x): x is Extract<Row, { kind: "task" }> => !!x)
      cur = preds.sort((a, b) => b.end.localeCompare(a.end))[0]
    }
    return { rows, from, days, critical: set }
  }, [project, allTasks, meta, projectId])

  if (!project || !model) return null
  if (model.rows.length === 0) {
    return (
      <SectionCard title="Timeline">
        <Empty icon={RiCalendarScheduleLine} title="Nothing to schedule" description="Add tasks or milestones to see the timeline." />
      </SectionCard>
    )
  }

  const { rows, from, days } = model
  const chartW = days * ppd
  const x = (date: string) => daysBetween(from, date) * ppd
  const today = todayISO()
  const rowIndex = new Map(rows.map((r, i) => [r.id, i]))

  const months: { label: string; left: number; width: number }[] = []
  for (let d = parseISO(from); daysBetween(from, format(d, "yyyy-MM-dd")) < days; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = format(d, "yyyy-MM-dd")
    const next = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    const left = x(key)
    const width = Math.min(chartW - left, daysBetween(key, format(next, "yyyy-MM-dd")) * ppd)
    months.push({ label: format(d, "MMM yyyy"), left, width })
  }
  const weeks: { left: number; label: string }[] = []
  for (let i = 0; i < days; i += 7) weeks.push({ left: i * ppd, label: format(addDays(parseISO(from), i), "d") })

  const arrows: { d: string; hot: boolean }[] = []
  rows.forEach((r, i) => {
    if (r.kind !== "task") return
    r.deps.forEach((dep) => {
      const j = rowIndex.get(dep)
      const p = j === undefined ? undefined : rows[j]
      if (!p || p.kind !== "task") return
      const x1 = x(p.end) + ppd
      const y1 = j! * ROW_H + ROW_H / 2
      const x2 = x(r.start)
      const y2 = i * ROW_H + ROW_H / 2
      const mid = Math.max(x1 + 8, Math.min(x2 - 8, x1 + 8))
      arrows.push({
        d: `M ${x1} ${y1} H ${mid} V ${y2} H ${Math.max(x2 - 2, mid)}`,
        hot: model.critical.has(r.id) && model.critical.has(p.id),
      })
    })
  })

  const bodyH = rows.length * ROW_H

  return (
    <SectionCard
      title="Timeline"
      description={`${fmtDate(project.startDate)} to ${fmtDate(project.expectedEndDate)}. Click a bar to open the task.`}
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Switch isSelected={critical} onChange={setCritical}>Critical path</Switch>
          <SegmentedControl aria-label="Zoom" selectedKeys={[zoom]} onSelectionChange={(k) => setZoom(([...k][0] as "week" | "month") ?? "month")}>
            <SegmentedControlItem id="month">Month</SegmentedControlItem>
            <SegmentedControlItem id="week">Week</SegmentedControlItem>
          </SegmentedControl>
        </div>
      }
      bodyClassName="p-0 md:p-0"
    >
      <div className="overflow-x-auto" role="region" aria-label="Project timeline" tabIndex={0}>
        <div className="flex" style={{ minWidth: `calc(10rem + ${chartW}px)` }}>
          <div className="sticky start-0 z-20 w-40 shrink-0 border-e border-border-button-default bg-background-primary-default md:w-56">
            <div className="flex items-end border-b border-border-button-default px-3 pb-2 text-caption-1-medium text-text-secondary" style={{ height: HEAD_H }}>
              Task / milestone
            </div>
            {rows.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={r.kind === "milestone"}
                onClick={() => r.kind === "task" && setOpenId(r.id)}
                className="flex w-full items-center gap-2 border-b border-border-button-default px-3 text-start text-body-regular text-text-primary enabled:cursor-pointer enabled:hover:bg-background-secondary-hover"
                style={{ height: ROW_H }}
              >
                {r.kind === "milestone" ? <span className="size-2.5 shrink-0 rotate-45 bg-chart-5" aria-hidden /> : null}
                <span className="truncate">{r.label}</span>
              </button>
            ))}
          </div>

          <div className="relative shrink-0" style={{ width: chartW, height: HEAD_H + bodyH }}>
            <div className="absolute inset-x-0 top-0 border-b border-border-button-default" style={{ height: HEAD_H }}>
              {months.map((m) => (
                <div key={m.label} className="absolute top-0 border-s border-border-button-default px-2 pt-1 text-caption-1-medium text-text-primary" style={{ left: m.left, width: m.width }}>
                  {m.label}
                </div>
              ))}
              {weeks.map((w) => (
                <span key={w.left} className="absolute bottom-1 -translate-x-1/2 text-caption-1-medium text-text-tertiary" style={{ left: w.left }}>
                  {zoom === "week" ? w.label : ""}
                </span>
              ))}
            </div>
            <div className="absolute inset-x-0" style={{ top: HEAD_H, height: bodyH }}>
              {weeks.map((w) => (
                <span key={w.left} className="absolute inset-y-0 border-s border-border-button-default/60" style={{ left: w.left }} />
              ))}
              {rows.map((r, i) => (
                <span key={r.id} className="absolute inset-x-0 border-b border-border-button-default/60" style={{ top: i * ROW_H, height: ROW_H }} />
              ))}
              {today >= from ? (
                <span className="absolute inset-y-0 z-10 w-px bg-accent-500" style={{ left: x(today) }} title={`Today ${fmtDate(today)}`} />
              ) : null}

              <svg className="pointer-events-none absolute inset-0" width={chartW} height={bodyH} aria-hidden>
                <defs>
                  <marker id="gantt-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M0 0 L6 3 L0 6 z" className="fill-foreground-icon-secondary" />
                  </marker>
                </defs>
                {arrows.map((a, i) => (
                  <path
                    key={i}
                    d={a.d}
                    fill="none"
                    markerEnd="url(#gantt-arrow)"
                    strokeWidth={critical && a.hot ? 2 : 1.25}
                    className={critical && a.hot ? "stroke-accent-600" : "stroke-foreground-icon-secondary"}
                  />
                ))}
              </svg>

              {rows.map((r, i) => {
                if (r.kind === "milestone") {
                  return (
                    <span
                      key={r.id}
                      title={`${r.label}: ${fmtDate(r.date)} (${r.status})`}
                      className={`absolute size-4 -translate-x-1/2 rotate-45 rounded-xs ${r.status === "completed" ? "bg-chart-7" : "bg-chart-5"}`}
                      style={{ left: x(r.date) + ppd / 2, top: i * ROW_H + ROW_H / 2 - 8 }}
                    />
                  )
                }
                const left = x(r.start)
                const width = Math.max((daysBetween(r.start, r.end) + 1) * ppd, 10)
                const hot = critical && model.critical.has(r.id)
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setOpenId(r.id)}
                    title={`${r.label}: ${fmtDate(r.start)} to ${fmtDate(r.end)} (${r.task.status})`}
                    aria-label={`${r.label}, ${fmtDate(r.start)} to ${fmtDate(r.end)}, ${r.task.status}`}
                    className={`absolute cursor-pointer overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring ${BAR[r.task.status]} ${hot ? "ring-2 ring-accent-600" : ""}`}
                    style={{ left, width, top: i * ROW_H + 9, height: ROW_H - 18 }}
                  >
                    <span className="absolute inset-y-0 start-0 bg-black/25" style={{ width: `${r.progress}%` }} />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border-button-default p-3 text-caption-1-medium text-text-secondary md:px-5">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-xs bg-chart-6" />Issued</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-xs bg-chart-8" />In progress</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-xs bg-chart-7" />Completed</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rotate-45 bg-chart-5" />Milestone</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-px bg-accent-500" />Today</span>
      </div>
      <TaskDrawer
        taskId={openId}
        onClose={() => setOpenId(null)}
        onEdit={(t) => {
          setOpenId(null)
          setEditing(t)
          setFormOpen(true)
        }}
      />
      <TaskFormDialog project={project} task={editing} isOpen={formOpen} onOpenChange={setFormOpen} />
    </SectionCard>
  )
}
