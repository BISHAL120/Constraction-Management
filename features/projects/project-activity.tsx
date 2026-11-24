"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiDeleteBin6Line, RiHistoryLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { notifyCreated } from "@/lib/crud"
import { useProjects } from "@/lib/store"
import { useCan, useSession } from "@/lib/store/session"
import { AreaF, FormGrid, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO, uid } from "@/features/core-kit/format"
import { Card, Empty, FilterSelect, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { ActivityLog, Project } from "@/types/projects"

const TYPES: ActivityLog["type"][] = ["progress", "issue", "approval", "change", "inspection"]
const COLOR: Record<ActivityLog["type"], ChipColor> = { progress: "blue", issue: "rose", approval: "lime", change: "purple", inspection: "cyan" }

const schema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  description: z.string().trim(),
  type: z.string().min(1),
  date: z.string().min(1, "Pick a date"),
  user: z.string().trim().min(2, "Enter a name"),
})
type Values = z.infer<typeof schema>

function LogForm({ project, close }: { project: Project; close: () => void }) {
  const role = useSession((s) => s.role)
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { title: "", description: "", type: "progress", date: todayISO(), user: role },
  })
  const submit = form.handleSubmit((v) => {
    const entry: ActivityLog = { id: uid("log"), ...v, type: v.type as ActivityLog["type"] }
    useProjects.getState().update(project.id, { activityLogs: [entry, ...project.activityLogs] })
    notifyCreated("Activity")
    close()
  })
  return (
    <FormShell title="Log activity" onSubmit={submit} close={close} submitLabel="Add entry">
      <TextF control={form.control} name="title" label="Title" />
      <AreaF control={form.control} name="description" label="Details" />
      <FormGrid>
        <SelF control={form.control} name="type" label="Type" options={toOptions(TYPES)} />
        <TextF control={form.control} name="date" label="Date" type="date" />
        <TextF control={form.control} name="user" label="By" />
      </FormGrid>
    </FormShell>
  )
}

export function ProjectActivity({ project }: { project: Project }) {
  const allow = useCan()
  const [type, setType] = useState("all")
  const [open, setOpen] = useState(false)
  const logs = project.activityLogs
    .filter((l) => type === "all" || l.type === type)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <SectionCard
      title="Activity log"
      action={
        <div className="flex items-center gap-2">
          <FilterSelect label="Type" value={type} onChange={setType} options={toOptions(TYPES)} />
          {allow("projects", "edit") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => setOpen(true)}>Log activity</Button>
          ) : null}
        </div>
      }
    >
      {logs.length === 0 ? (
        <Empty icon={RiHistoryLine} title="No activity" description="Log progress, issues, approvals and inspections." />
      ) : (
        <div className="flex flex-col gap-3">
          {logs.map((l) => (
            <Card key={l.id} className="flex flex-col gap-1.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <span className="text-body-medium text-text-primary">{l.title}</span>
                  <span className="text-caption-1-medium text-text-secondary">{l.user} - {fmtDate(l.date)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Pill color={COLOR[l.type]}>{l.type}</Pill>
                  <RowActions
                    label="Activity actions"
                    actions={[
                      {
                        label: "Delete",
                        icon: RiDeleteBin6Line,
                        danger: true,
                        hidden: !allow("projects", "delete"),
                        onSelect: () => {
                          const prev = project.activityLogs
                          useProjects.getState().update(project.id, { activityLogs: prev.filter((x) => x.id !== l.id) })
                          toast("Entry deleted", {
                            status: "success",
                            actions: [{ label: "Undo", onClick: () => useProjects.getState().update(project.id, { activityLogs: prev }) }],
                          })
                        },
                      },
                    ]}
                  />
                </div>
              </div>
              {l.description ? <p className="text-body-regular text-text-primary">{l.description}</p> : null}
            </Card>
          ))}
        </div>
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen}>
        {(close) => <LogForm project={project} close={close} />}
      </FormDialog>
    </SectionCard>
  )
}
