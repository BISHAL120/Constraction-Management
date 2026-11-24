"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiCheckboxCircleLine, RiDraggable, RiFlagLine, RiListCheck3, RiTimeLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Select, SelectItem } from "@/components/base/select/select"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useApprovals, useProjects, useSnags, useTasks } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { TaskStatus, type Priority } from "@/types"
import type { Task } from "@/types/tasks"
import { daysUntil, fmtDate, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FSelect, FTextarea, FormDialog, PlainSelect, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Card, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { cx } from "@/utils/cx"
import { PRIORITIES, STATUSES, priorityTone, severityTone, statusTone } from "./utils"

const schema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().optional(),
  status: z.string().min(1),
  priority: z.string().min(1),
  siteName: z.string().min(1, "Choose a site"),
  projectName: z.string().min(1, "Choose a project"),
  assignedTo: z.string().min(2, "Assign someone"),
  dueDate: z.string().min(1, "Due date is required"),
})
type Form = z.infer<typeof schema>
const empty: Form = { title: "", description: "", status: TaskStatus.Todo, priority: "Medium", siteName: "", projectName: "", assignedTo: "", dueDate: todayISO() }

export function TaskBoardView() {
  const ready = useReady()
  const can = useCan()
  const { items, add, update } = useTasks()
  const approvals = useApprovals((s) => s.items)
  const snags = useSnags((s) => s.items)
  const projects = useProjects((s) => s.items)
  const sites = useSiteOptions()
  const [tab, setTab] = useState("board")
  const [dragId, setDragId] = useState<string | null>(null)
  const [overCol, setOverCol] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [me, setMe] = useState("")
  const dlg = useFormDialog(schema, empty)
  const siteWatch = dlg.form.watch("siteName")

  const people = useMemo(() => Array.from(new Set([...items.map((t) => t.assignedTo), ...snags.map((s) => s.assignedTo)])).sort(), [items, snags])
  const viewer = me || people[0] || ""
  const projectOpts = useMemo(() => projects.filter((p) => !siteWatch || p.siteName === siteWatch).map((p) => ({ value: p.name, label: p.name })), [projects, siteWatch])

  const list = useList<Task>({
    items,
    search: (t, q) => includesText([t.title, t.description, t.assignedTo, t.siteName, t.projectName, t.id], q),
    filters: { site: (t, v) => t.siteName === v, priority: (t, v) => t.priority === v, assignee: (t, v) => t.assignedTo === v, status: (t, v) => t.status === v },
    sorters: { due: (a, b) => a.dueDate.localeCompare(b.dueDate), priority: (a, b) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority), created: (a, b) => b.createdDate.localeCompare(a.createdDate) },
    defaultSort: "due",
    pageSize: 8,
  })

  const stats = useMemo(() => ({
    open: items.filter((t) => t.status !== TaskStatus.Done).length,
    overdue: items.filter((t) => t.status !== TaskStatus.Done && daysUntil(t.dueDate) < 0).length,
    review: items.filter((t) => t.status === TaskStatus.InReview).length,
    done: items.filter((t) => t.status === TaskStatus.Done).length,
  }), [items])

  function move(id: string, status: string) {
    const t = items.find((x) => x.id === id)
    if (!t || t.status === status) return
    update(id, { status: status as TaskStatus, completedDate: status === TaskStatus.Done ? todayISO() : undefined })
    toast.success(`Moved to ${status}`, { description: t.title })
  }

  function save(v: Form) {
    const data = { ...v, description: v.description ?? "", status: v.status as TaskStatus, priority: v.priority as Priority }
    if (dlg.editId) { update(dlg.editId, data); notifySaved("Task") } else { add({ ...data, assignedBy: "Project Manager", createdDate: todayISO() }); notifyCreated("Task") }
  }

  const Menu = ({ t }: { t: Task }) => (
    <RowMenu label={`Actions for ${t.title}`} actions={[
      { label: "Edit", onClick: () => dlg.openEdit({ title: t.title, description: t.description, status: t.status, priority: t.priority, siteName: t.siteName, projectName: t.projectName, assignedTo: t.assignedTo, dueDate: t.dueDate }, t.id), hidden: !can("tasks", "edit") },
      { label: "Delete", danger: true, onClick: () => setDeleting(t), hidden: !can("tasks", "delete") },
    ]} />
  )

  const MoveSelect = ({ t }: { t: Task }) => can("tasks", "edit") ? (
    <Select aria-label={`Move ${t.title}`} size="sm" selectedKey={t.status} onSelectionChange={(k) => move(t.id, String(k))} triggerClassName="w-full">
      {STATUSES.map((s) => <SelectItem key={s} id={s} textValue={s}>Move to: {s}</SelectItem>)}
    </Select>
  ) : null

  const due = (t: Task) => { const d = daysUntil(t.dueDate); return t.status === TaskStatus.Done ? null : d < 0 ? <Tag tone="danger">{-d}d overdue</Tag> : d <= 2 ? <Tag tone="warning">Due {d === 0 ? "today" : `in ${d}d`}</Tag> : null }

  const mineTasks = items.filter((t) => t.assignedTo === viewer && t.status !== TaskStatus.Done)
  const mineSnags = snags.filter((s) => s.assignedTo === viewer && (s.status === "open" || s.status === "in-progress"))
  const mineApprovals = approvals.filter((a) => a.requestedBy === viewer && a.status === "pending")
  const inbox = [
    ...mineTasks.map((t) => ({ key: t.id, kind: "Task", title: t.title, sub: `${t.siteName} · due ${fmtDate(t.dueDate)}`, tag: <Tag tone={priorityTone[t.priority]}>{t.priority}</Tag>, href: "/tasks" })),
    ...mineSnags.map((s) => ({ key: s.id, kind: "Snag", title: s.title, sub: `${s.siteName} · ${s.status}`, tag: <Tag tone={severityTone[s.severity]}>{s.severity}</Tag>, href: "/tasks/snags" })),
    ...mineApprovals.map((a) => ({ key: a.id, kind: "Approval", title: a.title, sub: `Requested ${fmtDate(a.requestDate)} · waiting`, tag: <Tag tone="warning">pending</Tag>, href: "/tasks/approvals" })),
  ]

  return (
    <Page title="Tasks" description="Board, list and your personal inbox." actions={can("tasks", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew()}>New task</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Open tasks" value={stats.open} icon={RiListCheck3} />
          <Kpi label="Overdue" value={stats.overdue} icon={RiTimeLine} tone={stats.overdue ? "danger" : "default"} />
          <Kpi label="In review" value={stats.review} icon={RiFlagLine} />
          <Kpi label="Done" value={stats.done} icon={RiCheckboxCircleLine} />
        </KpiGrid>
      )}
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Task views">
          <Tab id="board">Board</Tab>
          <Tab id="list" count={items.length}>List</Tab>
          <Tab id="mine" count={inbox.length}>My tasks</Tab>
        </TabList>

        <div className="mt-4"><Toolbar q={list.q} onQ={list.setQ} placeholder="Search tasks">
          <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
          <FilterSelect label="Priority" value={list.filterValues.priority ?? "all"} onChange={(v) => list.setFilter("priority", v)} options={opt(PRIORITIES)} />
          <FilterSelect label="Assignee" value={list.filterValues.assignee ?? "all"} onChange={(v) => list.setFilter("assignee", v)} options={opt(people)} />
          <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "due", label: "Due date" }, { value: "priority", label: "Priority" }, { value: "created", label: "Newest" }]} />
        </Toolbar></div>

        <TabPanel id="board">
          {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No tasks match" : "No tasks yet"} action={can("tasks", "create") ? { label: "New task", onClick: () => dlg.openNew() } : undefined} /> : (
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-4">
              {STATUSES.map((status) => {
                const col = list.filtered.filter((t) => t.status === status)
                return (
                  <section
                    key={status}
                    aria-label={`${status} column`}
                    onDragOver={(e) => { e.preventDefault(); setOverCol(status) }}
                    onDragLeave={() => setOverCol((c) => (c === status ? null : c))}
                    onDrop={() => { if (dragId) move(dragId, status); setDragId(null); setOverCol(null) }}
                    className={cx("flex min-h-40 w-[85%] shrink-0 snap-start flex-col gap-3 rounded-3xl border bg-background-secondary-default p-3 md:w-auto", overCol === status ? "border-accent-500" : "border-border-button-default")}
                  >
                    <header className="flex items-center justify-between px-1"><span className="text-body-medium text-text-primary">{status}</span><Tag>{col.length}</Tag></header>
                    {col.length === 0 ? <p className="px-1 py-6 text-center text-caption-1-medium text-text-tertiary">Drop tasks here</p> : col.map((t) => (
                      <article
                        key={t.id}
                        draggable={can("tasks", "edit")}
                        onDragStart={() => setDragId(t.id)}
                        onDragEnd={() => { setDragId(null); setOverCol(null) }}
                        className={cx("flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-primary-default p-3", dragId === t.id && "opacity-50")}
                      >
                        <div className="flex items-start gap-1">
                          {can("tasks", "edit") ? <RiDraggable className="mt-0.5 hidden size-4 shrink-0 cursor-grab text-foreground-icon-tertiary md:block" aria-hidden /> : null}
                          <div className="min-w-0 flex-1"><div className="text-body-medium text-text-primary">{t.title}</div><div className="text-caption-1-medium text-text-tertiary">{t.siteName}</div></div>
                          <Menu t={t} />
                        </div>
                        <div className="flex flex-wrap items-center gap-1"><Tag tone={priorityTone[t.priority]}>{t.priority}</Tag>{due(t)}</div>
                        <div className="flex items-center justify-between text-caption-1-medium text-text-secondary"><span>{t.assignedTo}</span><span>{fmtDate(t.dueDate)}</span></div>
                        <MoveSelect t={t} />
                      </article>
                    ))}
                  </section>
                )
              })}
            </div>
          )}
        </TabPanel>

        <TabPanel id="list" className="flex flex-col gap-4">
          <div className="max-w-xs"><FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={opt(STATUSES)} /></div>
          {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title="No tasks match" /> : (
            <>
              <ResponsiveTable
                label="Tasks"
                rows={list.rows}
                rowKey={(t) => t.id}
                columns={[
                  { key: "t", header: "Task", cell: (t) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{t.title}</div><div className="text-caption-1-medium text-text-tertiary">{t.siteName} · {t.projectName}</div></div> },
                  { key: "s", header: "Status", cell: (t) => <Tag tone={statusTone[t.status]}>{t.status}</Tag> },
                  { key: "p", header: "Priority", cell: (t) => <Tag tone={priorityTone[t.priority]}>{t.priority}</Tag> },
                  { key: "a", header: "Assignee", cell: (t) => t.assignedTo },
                  { key: "d", header: "Due", cell: (t) => <span className="flex items-center gap-1">{fmtDate(t.dueDate)} {due(t)}</span> },
                  { key: "x", header: "", cell: (t) => <Menu t={t} /> },
                ]}
                card={(t) => (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{t.title}</div><div className="text-caption-1-medium text-text-tertiary">{t.siteName}</div></div><Menu t={t} /></div>
                    <CardRow label="Status"><Tag tone={statusTone[t.status]}>{t.status}</Tag></CardRow>
                    <CardRow label="Priority"><Tag tone={priorityTone[t.priority]}>{t.priority}</Tag></CardRow>
                    <CardRow label="Assignee">{t.assignedTo}</CardRow>
                    <CardRow label="Due">{fmtDate(t.dueDate)}</CardRow>
                    <div className="mt-2"><MoveSelect t={t} /></div>
                  </div>
                )}
              />
              <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="mine" className="flex flex-col gap-4">
          <div className="max-w-xs"><PlainSelect label="Viewing inbox for" value={viewer} onChange={setMe} options={opt(people)} /></div>
          <Card title={`Inbox (${inbox.length})`}>
            {inbox.length === 0 ? <Empty title="Inbox zero" description="Nothing assigned to this person right now." icon={RiCheckboxCircleLine} /> : (
              <ul className="flex flex-col divide-y divide-separator-border">
                {inbox.map((i) => (
                  <li key={i.key} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0"><div className="flex items-center gap-2"><Tag tone="neutral">{i.kind}</Tag><span className="text-body-medium text-text-primary">{i.title}</span></div><div className="mt-0.5 text-caption-1-medium text-text-tertiary">{i.sub}</div></div>
                    <div className="flex items-center gap-2">{i.tag}<a href={i.href} className="text-body-medium text-accent-600 hover:underline">Open</a></div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </TabPanel>
      </Tabs>

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit task" : "New task"} size="lg" form={dlg.form} onValid={save}>
        <FInput form={dlg.form} name="title" label="Title" wide />
        <FTextarea form={dlg.form} name="description" label="Description" />
        <FSelect form={dlg.form} name="status" label="Status" options={opt(STATUSES)} />
        <FSelect form={dlg.form} name="priority" label="Priority" options={opt(PRIORITIES)} />
        <FSelect form={dlg.form} name="siteName" label="Site" options={sites} />
        <FSelect form={dlg.form} name="projectName" label="Project" options={projectOpts} />
        <FInput form={dlg.form} name="assignedTo" label="Assigned to" />
        <FDate form={dlg.form} name="dueDate" label="Due date" />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.title ?? "task"} onConfirm={() => deleting && removeWithUndo(useTasks, deleting.id, "Task")} />
    </Page>
  )
}
