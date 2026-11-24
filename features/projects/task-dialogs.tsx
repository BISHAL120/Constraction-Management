"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiChat3Line, RiDeleteBin6Line, RiEditLine, RiLinkM } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { IconButton } from "@/components/base/buttons/icon-button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer"
import { Input } from "@/components/base/input/input"
import { Textarea } from "@/components/base/textarea/textarea"
import { toast } from "@/components/base/toast/toast"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useProjectTasks, useWorkers } from "@/lib/store"
import { useTaskComments, useTaskMeta } from "@/lib/store/core"
import { useCan, useSession } from "@/lib/store/session"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO, uid } from "@/features/core-kit/format"
import { PRIORITIES, TASK_STATUSES, priorityColor, taskStatusColor } from "@/features/core-kit/status"
import { Pill, ProgressLine } from "@/features/core-kit/ui"
import { Priority } from "@/types"
import { ProjectTaskStatus, type Project, type ProjectTask } from "@/types/projects"
import { moveTask, subtaskProgress, useTaskMetaOf } from "./task-utils"

const schema = z.object({
  title: z.string().trim().min(3, "Enter a task title"),
  description: z.string().trim(),
  status: z.string().min(1),
  priority: z.string().min(1),
  assignedToId: z.string(),
  startDate: z.string(),
  dueDate: z.string().min(1, "Pick a due date"),
  estimateHours: z.union([z.number(), z.nan()]),
  dependsOn: z.array(z.string()),
})
type Values = z.infer<typeof schema>

function TaskForm({ project, task, close }: { project: Project; task?: ProjectTask; close: () => void }) {
  const { items: workers } = useWorkers()
  const { items: tasks, add, update } = useProjectTasks()
  const { meta } = useTaskMetaOf(task?.id ?? "new")
  const team = workers.filter((w) => project.workerIds.includes(w.id))
  const others = tasks.filter((t) => t.projectId === project.id && t.id !== task?.id)

  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? ProjectTaskStatus.Issued,
      priority: task?.priority ?? Priority.Medium,
      assignedToId: task?.assignedToId ?? "",
      startDate: task ? (meta.startDate ?? task.createdDate) : todayISO(),
      dueDate: task?.dueDate ?? "",
      estimateHours: meta.estimateHours ?? NaN,
      dependsOn: task ? meta.dependsOn : [],
    },
  })

  const submit = form.handleSubmit((v) => {
    if (v.startDate && v.dueDate < v.startDate) {
      form.setError("dueDate", { message: "Due date must be after the start" })
      return
    }
    const assignee = workers.find((w) => w.id === v.assignedToId)
    const fields = {
      title: v.title,
      description: v.description,
      status: v.status as ProjectTaskStatus,
      priority: v.priority as Priority,
      assignedToId: v.assignedToId,
      assignedTo: assignee?.name ?? (v.assignedToId ? (task?.assignedTo ?? "") : "Unassigned"),
      dueDate: v.dueDate,
    }
    const extra = {
      startDate: v.startDate || undefined,
      estimateHours: Number.isFinite(v.estimateHours) ? v.estimateHours : undefined,
      dependsOn: v.dependsOn,
    }
    const metaStore = useTaskMeta.getState()
    if (task) {
      const changed = task.title !== v.title || task.description !== v.description
      update(task.id, {
        ...fields,
        completedDate: fields.status === ProjectTaskStatus.Completed ? (task.completedDate ?? todayISO()) : undefined,
        editHistory: changed
          ? [
              ...(task.editHistory ?? []),
              { version: (task.editHistory?.length ?? 0) + 1, title: task.title, description: task.description, editedBy: "You", editedAt: todayISO() },
            ]
          : task.editHistory,
      })
      if (metaStore.items.some((m) => m.id === task.id)) metaStore.update(task.id, extra)
      else metaStore.add({ id: task.id, subtasks: [], ...extra })
      notifySaved("Task")
    } else {
      const created = add({ ...fields, projectId: project.id, createdDate: todayISO() })
      metaStore.add({ id: created.id, subtasks: [], ...extra })
      notifyCreated("Task")
    }
    close()
  })

  return (
    <FormShell title={task ? "Edit task" : "New task"} description={project.name} submitLabel={task ? "Save" : "Add task"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="title" label="Title" isRequired />
      <AreaF control={form.control} name="description" label="Description" />
      <FormGrid>
        <SelF control={form.control} name="status" label="Status" options={toOptions(TASK_STATUSES)} />
        <SelF control={form.control} name="priority" label="Priority" options={toOptions(PRIORITIES)} />
        <SelF
          control={form.control}
          name="assignedToId"
          label="Assignee"
          placeholder="Unassigned"
          options={team.map((w) => ({ value: w.id, label: `${w.name} (${w.role})` }))}
        />
        <NumF control={form.control} name="estimateHours" label="Estimate (hours)" />
        <TextF control={form.control} name="startDate" label="Start date" type="date" />
        <TextF control={form.control} name="dueDate" label="Due date" type="date" />
      </FormGrid>
      {others.length > 0 ? (
        <Controller
          control={form.control}
          name="dependsOn"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-body-medium text-text-primary">Depends on</legend>
              <div className="flex max-h-40 flex-col gap-2 overflow-y-auto">
                {others.map((t) => (
                  <Checkbox
                    key={t.id}
                    isSelected={field.value.includes(t.id)}
                    onChange={(on) => field.onChange(on ? [...field.value, t.id] : field.value.filter((x) => x !== t.id))}
                  >
                    {t.title}
                  </Checkbox>
                ))}
              </div>
            </fieldset>
          )}
        />
      ) : null}
    </FormShell>
  )
}

export function TaskFormDialog({
  project,
  task,
  isOpen,
  onOpenChange,
}: {
  project: Project
  task?: ProjectTask
  isOpen: boolean
  onOpenChange: (o: boolean) => void
}) {
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {(close) => <TaskForm project={project} task={task} close={close} />}
    </FormDialog>
  )
}

/** Side panel: status, subtasks checklist, dependencies and comment thread. */
export function TaskDrawer({
  taskId,
  onClose,
  onEdit,
}: {
  taskId: string | null
  onClose: () => void
  onEdit: (t: ProjectTask) => void
}) {
  const allow = useCan()
  const role = useSession((s) => s.role)
  const { items: tasks } = useProjectTasks()
  const { items: comments, add: addComment } = useTaskComments()
  const task = tasks.find((t) => t.id === taskId)
  const { meta, patch } = useTaskMetaOf(taskId ?? "none")
  const [subtask, setSubtask] = useState("")
  const [comment, setComment] = useState("")

  const own = comments.filter((c) => c.taskId === taskId).sort((a, b) => a.date.localeCompare(b.date))
  const { done, total } = subtaskProgress(meta.subtasks)
  const deps = meta.dependsOn.map((id) => tasks.find((t) => t.id === id)).filter((t): t is ProjectTask => !!t)

  return (
    <Drawer isOpen={!!taskId} onOpenChange={(o) => !o && onClose()} size="lg">
      {() =>
        task ? (
          <>
            <DrawerHeader title={task.title} description={`${task.assignedTo || "Unassigned"} - due ${fmtDate(task.dueDate)}`} />
            <DrawerBody>
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill color={taskStatusColor[task.status]}>{task.status}</Pill>
                  <Pill color={priorityColor[task.priority]}>{task.priority}</Pill>
                  {allow("projects", "edit") ? (
                    <Button size="xs" variant="secondary" leadingIcon={RiEditLine} onClick={() => onEdit(task)}>Edit</Button>
                  ) : null}
                </div>
                {task.description ? <p className="text-body-regular text-text-primary">{task.description}</p> : null}

                <section className="flex flex-col gap-2" aria-label="Checklist">
                  <div className="flex items-center justify-between">
                    <h3 className="text-body-medium text-text-primary">Checklist</h3>
                    <span className="text-caption-1-medium text-text-secondary">{done}/{total}</span>
                  </div>
                  {total > 0 ? <ProgressLine value={(done / total) * 100} /> : null}
                  {meta.subtasks.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2">
                      <Checkbox
                        isSelected={s.done}
                        isDisabled={!allow("projects", "edit")}
                        onChange={(v) => patch({ subtasks: meta.subtasks.map((x) => (x.id === s.id ? { ...x, done: v } : x)) })}
                      >
                        <span className={s.done ? "text-text-secondary line-through" : ""}>{s.title}</span>
                      </Checkbox>
                      {allow("projects", "edit") ? (
                        <IconButton icon={RiDeleteBin6Line} size="small" aria-label={`Remove ${s.title}`} onClick={() => patch({ subtasks: meta.subtasks.filter((x) => x.id !== s.id) })} />
                      ) : null}
                    </div>
                  ))}
                  {allow("projects", "edit") ? (
                    <form
                      className="flex items-end gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!subtask.trim()) return
                        patch({ subtasks: [...meta.subtasks, { id: uid("st"), title: subtask.trim(), done: false }] })
                        setSubtask("")
                      }}
                    >
                      <Input aria-label="New checklist item" placeholder="Add checklist item" value={subtask} onChange={setSubtask} className="flex-1" />
                      <Button type="submit" variant="secondary" leadingIcon={RiAddLine}>Add</Button>
                    </form>
                  ) : null}
                </section>

                {deps.length > 0 ? (
                  <section className="flex flex-col gap-2" aria-label="Dependencies">
                    <h3 className="text-body-medium text-text-primary">Depends on</h3>
                    {deps.map((d) => (
                      <div key={d.id} className="flex items-center gap-2 text-body-regular text-text-primary">
                        <RiLinkM className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{d.title}</span>
                        <Pill color={taskStatusColor[d.status]}>{d.status}</Pill>
                      </div>
                    ))}
                  </section>
                ) : null}

                <section className="flex flex-col gap-3" aria-label="Comments">
                  <h3 className="flex items-center gap-1.5 text-body-medium text-text-primary">
                    <RiChat3Line className="size-4" aria-hidden /> Comments ({own.length})
                  </h3>
                  {own.length === 0 ? <p className="text-body-regular text-text-secondary">No comments yet.</p> : null}
                  {own.map((c) => (
                    <div key={c.id} className="rounded-2xl bg-background-secondary-default p-3">
                      <div className="flex justify-between gap-2 text-caption-1-medium text-text-secondary">
                        <span>{c.author}</span>
                        <span>{fmtDate(c.date)}</span>
                      </div>
                      <p className="mt-1 text-body-regular text-text-primary">{c.text}</p>
                    </div>
                  ))}
                  <form
                    className="flex flex-col gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!comment.trim()) return
                      addComment({ taskId: task.id, author: role, text: comment.trim(), date: todayISO() })
                      setComment("")
                      toast("Comment added", { status: "success" })
                    }}
                  >
                    <Textarea aria-label="Add a comment" placeholder="Write a comment" rows={2} value={comment} onChange={setComment} />
                    <div className="flex justify-end"><Button type="submit" size="small" disabled={!comment.trim()}>Comment</Button></div>
                  </form>
                </section>

                {allow("projects", "delete") ? (
                  <Button
                    variant="danger"
                    leadingIcon={RiDeleteBin6Line}
                    onClick={() => {
                      removeWithUndo(useProjectTasks, task.id, "Task")
                      onClose()
                    }}
                  >
                    Delete task
                  </Button>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {TASK_STATUSES.filter((s) => s !== task.status).map((s) => (
                    <Button key={s} size="small" variant="secondary" onClick={() => moveTask(task, s)}>
                      Move to {s}
                    </Button>
                  ))}
                </div>
              </div>
            </DrawerBody>
          </>
        ) : (
          <DrawerHeader title="Task not found" />
        )
      }
    </Drawer>
  )
}
