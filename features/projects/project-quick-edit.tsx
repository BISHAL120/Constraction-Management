"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { notifySaved } from "@/lib/crud"
import { useProjects } from "@/lib/store"
import { FormGrid, NumF, SelF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { PROJECT_TRANSITIONS } from "@/features/core-kit/status"
import type { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"
import { useProjectActions } from "./project-actions"

const schema = z.object({
  status: z.string().min(1),
  expectedEndDate: z.string().min(1, "Pick a date"),
  budget: z.number().min(1, "Enter a budget"),
})
type Values = z.infer<typeof schema>

function Body({ project, close }: { project: Project; close: () => void }) {
  const { changeStatus } = useProjectActions()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { status: project.status, expectedEndDate: project.expectedEndDate, budget: project.budget },
  })
  const options = [project.status, ...PROJECT_TRANSITIONS[project.status]].map((s) => ({ value: s, label: s }))
  const submit = form.handleSubmit((v) => {
    if (v.status !== project.status && !changeStatus(project, v.status as ProjectStatus)) return
    useProjects.getState().update(project.id, { expectedEndDate: v.expectedEndDate, budget: v.budget })
    notifySaved(project.name)
    close()
  })
  return (
    <FormShell title="Quick edit" description={project.name} onSubmit={submit} close={close}>
      <SelF control={form.control} name="status" label="Status" options={options} />
      <FormGrid>
        <TextF control={form.control} name="expectedEndDate" label="Expected end" type="date" />
        <NumF control={form.control} name="budget" label="Budget (SGD)" currency />
      </FormGrid>
    </FormShell>
  )
}

export function QuickEditDialog({
  project,
  onOpenChange,
}: {
  project: Project | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog isOpen={!!project} onOpenChange={onOpenChange} size="sm">
      {(close) => (project ? <Body project={project} close={close} /> : <span />)}
    </FormDialog>
  )
}
