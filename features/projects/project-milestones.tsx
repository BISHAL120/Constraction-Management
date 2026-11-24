"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiCheckboxCircleFill, RiCheckLine, RiDeleteBin6Line, RiEditLine, RiFlagLine, RiTimeLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { notifyCreated, notifySaved } from "@/lib/crud"
import { toast } from "@/components/base/toast/toast"
import { useProjects } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { FormGrid, SelF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, uid } from "@/features/core-kit/format"
import { Empty, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { Milestone, Project } from "@/types/projects"

const OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
]

const schema = z.object({
  name: z.string().trim().min(3, "Enter a milestone name"),
  dueDate: z.string().min(1, "Pick a due date"),
  status: z.string().min(1),
})
type Values = z.infer<typeof schema>

function MilestoneForm({ project, milestone, close }: { project: Project; milestone?: Milestone; close: () => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { name: milestone?.name ?? "", dueDate: milestone?.dueDate ?? "", status: milestone?.status ?? "pending" },
  })
  const submit = form.handleSubmit((v) => {
    const status = v.status as Milestone["status"]
    const next = milestone
      ? project.milestones.map((m) => (m.id === milestone.id ? { ...m, ...v, status } : m))
      : [...project.milestones, { id: uid("m"), ...v, status }]
    useProjects.getState().update(project.id, { milestones: next })
    if (milestone) notifySaved("Milestone")
    else notifyCreated("Milestone")
    close()
  })
  return (
    <FormShell title={milestone ? "Edit milestone" : "New milestone"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="name" label="Milestone" />
      <FormGrid>
        <TextF control={form.control} name="dueDate" label="Due date" type="date" />
        <SelF control={form.control} name="status" label="Status" options={OPTIONS} />
      </FormGrid>
    </FormShell>
  )
}

export function ProjectMilestones({ project }: { project: Project }) {
  const allow = useCan()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Milestone | undefined>()
  const sorted = [...project.milestones].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const setMs = (next: Milestone[]) => useProjects.getState().update(project.id, { milestones: next })

  return (
    <SectionCard
      title="Milestones"
      description={`${project.milestones.filter((m) => m.status === "completed").length} of ${project.milestones.length} complete`}
      action={
        allow("projects", "edit") ? (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>Add</Button>
        ) : null
      }
    >
      {sorted.length === 0 ? (
        <Empty icon={RiFlagLine} title="No milestones" description="Add key dates to track on the timeline." />
      ) : (
        <ol className="flex flex-col gap-3">
          {sorted.map((m) => (
            <li key={m.id} className="flex items-start gap-3">
              {m.status === "completed" ? (
                <RiCheckboxCircleFill className="mt-0.5 size-5 shrink-0 text-notification-success-foreground" aria-hidden />
              ) : (
                <RiTimeLine className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-body-medium text-text-primary">{m.name}</span>
                <span className="text-caption-1-medium text-text-secondary">Due {fmtDate(m.dueDate)}</span>
              </div>
              <Pill color={m.status === "completed" ? "lime" : m.status === "in-progress" ? "blue" : "neutral"}>
                {OPTIONS.find((o) => o.value === m.status)?.label}
              </Pill>
              <RowActions
                label={`Actions for ${m.name}`}
                actions={[
                  {
                    label: "Mark complete",
                    icon: RiCheckLine,
                    hidden: m.status === "completed" || !allow("projects", "edit"),
                    onSelect: () => setMs(project.milestones.map((x) => (x.id === m.id ? { ...x, status: "completed" } : x))),
                  },
                  { label: "Edit", icon: RiEditLine, hidden: !allow("projects", "edit"), onSelect: () => { setEditing(m); setOpen(true) } },
                  {
                    label: "Delete",
                    icon: RiDeleteBin6Line,
                    danger: true,
                    hidden: !allow("projects", "delete"),
                    onSelect: () => {
                      const prev = project.milestones
                      setMs(prev.filter((x) => x.id !== m.id))
                      toast("Milestone deleted", { status: "success", actions: [{ label: "Undo", onClick: () => setMs(prev) }] })
                    },
                  },
                ]}
              />
            </li>
          ))}
        </ol>
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen}>
        {(close) => <MilestoneForm project={project} milestone={editing} close={close} />}
      </FormDialog>
    </SectionCard>
  )
}
