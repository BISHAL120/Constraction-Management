"use client"

import { useMemo, useState } from "react"
import {
  RiAddLine, RiArrowRightLine, RiChat3Line, RiCheckboxLine, RiDeleteBin6Line, RiDraggable, RiEditLine, RiLinkM,
} from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProjectTasks, useProjects } from "@/lib/store"
import { useTaskComments, useTaskMeta } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { fmtDate, initialsOf, todayISO } from "@/features/core-kit/format"
import { PRIORITIES, TASK_STATUSES, priorityColor } from "@/features/core-kit/status"
import { Empty, FilterSelect, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import { ProjectTaskStatus, type ProjectTask } from "@/types/projects"
import { TaskDrawer, TaskFormDialog } from "./task-dialogs"
import { moveTask, subtaskProgress } from "./task-utils"

const COLUMN_TONE: Record<ProjectTaskStatus, string> = {
  [ProjectTaskStatus.Issued]: "border-t-border-button-default",
  [ProjectTaskStatus.InProgress]: "border-t-chart-8",
  [ProjectTaskStatus.Completed]: "border-t-chart-7",
  [ProjectTaskStatus.Cancelled]: "border-t-chart-3",
}

export function ProjectKanban({ projectId }: { projectId: string }) {
  const allow = useCan()
  const project = useProjects((s) => s.items.find((p) => p.id === projectId))
  const { items: allTasks } = useProjectTasks()
  const { items: meta } = useTaskMeta()
  const { items: comments } = useTaskComments()
  const [assignee, setAssignee] = useState("all")
  const [priority, setPriority] = useState("all")
  const [dragId, setDragId] = useState<string | null>(null)
  const [overCol, setOverCol] = useState<string | null>(null)
  const [formTask, setFormTask] = useState<ProjectTask | undefined>()
  const [formOpen, setFormOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<ProjectTask | null>(null)

  const tasks = useMemo(
    () =>
      allTasks.filter(
        (t) =>
          t.projectId === projectId &&
          (assignee === "all" || (t.assignedToId || t.assignedTo) === assignee) &&
          (priority === "all" || t.priority === priority),
      ),
    [allTasks, projectId, assignee, priority],
  )
  const assignees = useMemo(() => {
    const m = new Map<string, string>()
    allTasks.filter((t) => t.projectId === projectId).forEach((t) => m.set(t.assignedToId || t.assignedTo, t.assignedTo))
    return [...m.entries()].map(([value, label]) => ({ value, label: label || "Unassigned" }))
  }, [allTasks, projectId])

  if (!project) return null
  const canEdit = allow("projects", "edit")
  const today = todayISO()

  const edit = (t?: ProjectTask) => {
    setFormTask(t)
    setFormOpen(true)
  }

  return (
    <SectionCard
      title="Tasks"
      description={`${tasks.length} task${tasks.length === 1 ? "" : "s"}. Drag cards between columns, or use the menu on a card.`}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect label="Assignee" value={assignee} onChange={setAssignee} options={assignees} />
          <FilterSelect label="Priority" value={priority} onChange={setPriority} options={PRIORITIES.map((v) => ({ value: v, label: v }))} />
          {allow("projects", "create") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => edit(undefined)}>Add task</Button>
          ) : null}
        </div>
      }
    >
      {tasks.length === 0 && assignee === "all" && priority === "all" ? (
        <Empty
          icon={RiCheckboxLine}
          title="No tasks yet"
          description="Add the first task for this project."
          action={allow("projects", "create") ? <Button leadingIcon={RiAddLine} onClick={() => edit(undefined)}>Add task</Button> : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((status) => {
            const col = tasks.filter((t) => t.status === status)
            const isOver = overCol === status && !!dragId
            return (
              <div
                key={status}
                onDragOver={(e) => {
                  if (!canEdit) return
                  e.preventDefault()
                  setOverCol(status)
                }}
                onDragLeave={() => setOverCol((c) => (c === status ? null : c))}
                onDrop={(e) => {
                  e.preventDefault()
                  const t = allTasks.find((x) => x.id === dragId)
                  if (t && canEdit) moveTask(t, status)
                  setDragId(null)
                  setOverCol(null)
                }}
                className={`flex min-h-32 flex-col gap-2 rounded-2xl border border-t-4 border-border-button-default bg-background-secondary-default p-2.5 transition-colors ${COLUMN_TONE[status]} ${isOver ? "bg-background-tertiary-default" : ""}`}
              >
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-body-medium text-text-primary">{status}</h3>
                  <span className="text-caption-1-medium text-text-secondary tabular-nums">{col.length}</span>
                </div>
                {col.length === 0 ? <p className="py-4 text-center text-caption-1-medium text-text-secondary">No tasks</p> : null}
                {col.map((t) => {
                  const m = meta.find((x) => x.id === t.id)
                  const sp = subtaskProgress(m?.subtasks ?? [])
                  const cc = comments.filter((c) => c.taskId === t.id).length
                  const overdue = t.dueDate < today && t.status !== ProjectTaskStatus.Completed && t.status !== ProjectTaskStatus.Cancelled
                  return (
                    <div
                      key={t.id}
                      draggable={canEdit}
                      onDragStart={() => setDragId(t.id)}
                      onDragEnd={() => {
                        setDragId(null)
                        setOverCol(null)
                      }}
                      className={`flex flex-col gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-3 shadow-xs ${dragId === t.id ? "opacity-40" : ""}`}
                    >
                      <div className="flex items-start gap-1">
                        <button
                          type="button"
                          onClick={() => setOpenId(t.id)}
                          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 text-start outline-none focus-visible:underline"
                        >
                          <span className="text-body-medium text-text-primary">{t.title}</span>
                        </button>
                        {canEdit ? <RiDraggable className="mt-0.5 hidden size-4 shrink-0 text-foreground-icon-secondary md:block" aria-hidden /> : null}
                        <RowActions
                          label={`Actions for ${t.title}`}
                          actions={[
                            ...TASK_STATUSES.filter((s) => s !== t.status).map((s) => ({
                              label: `Move to ${s}`,
                              icon: RiArrowRightLine,
                              hidden: !canEdit,
                              onSelect: () => moveTask(t, s),
                            })),
                            { label: "Edit", icon: RiEditLine, hidden: !canEdit, onSelect: () => edit(t) },
                            { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("projects", "delete"), onSelect: () => setDeleting(t) },
                          ]}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Pill color={priorityColor[t.priority]}>{t.priority}</Pill>
                        <span className={`text-caption-1-medium ${overdue ? "text-notification-error-foreground" : "text-text-secondary"}`}>
                          {overdue ? "Overdue " : "Due "}{fmtDate(t.dueDate, "d MMM")}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Avatar size="xs" initials={initialsOf(t.assignedTo || "?")} />
                          <span className="truncate text-caption-1-medium text-text-secondary">{t.assignedTo || "Unassigned"}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-caption-1-medium text-text-secondary">
                          {sp.total > 0 ? <span className="flex items-center gap-0.5"><RiCheckboxLine className="size-3.5" aria-hidden />{sp.done}/{sp.total}</span> : null}
                          {cc > 0 ? <span className="flex items-center gap-0.5"><RiChat3Line className="size-3.5" aria-hidden />{cc}</span> : null}
                          {(m?.dependsOn.length ?? 0) > 0 ? <span className="flex items-center gap-0.5"><RiLinkM className="size-3.5" aria-hidden />{m?.dependsOn.length}</span> : null}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}
      <TaskFormDialog project={project} task={formTask} isOpen={formOpen} onOpenChange={setFormOpen} />
      <TaskDrawer
        taskId={openId}
        onClose={() => setOpenId(null)}
        onEdit={(t) => {
          setOpenId(null)
          edit(t)
        }}
      />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `task "${deleting.title}"` : "task"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useProjectTasks, deleting.id, "Task")
          setDeleting(null)
        }}
      />
    </SectionCard>
  )
}
