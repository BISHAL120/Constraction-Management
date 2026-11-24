"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch, type Resolver } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/base/buttons/button"
import { notifyCreated, notifySaved } from "@/lib/crud"
import { useClients, useProjects, useSites, useTeams } from "@/lib/store"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { siteCoords } from "@/features/core-kit/geo"
import { PROJECT_STATUSES, WORK_TYPES } from "@/features/core-kit/status"
import { Card } from "@/features/core-kit/ui"
import { LocationPicker } from "@/features/map/location-picker"
import { ProjectStatus, WorkType } from "@/types"
import type { Project } from "@/types/projects"

const schema = z
  .object({
    name: z.string().trim().min(3, "Enter a project name"),
    workType: z.string().min(1, "Select a work type"),
    status: z.string().min(1),
    siteId: z.string().min(1, "Select a site"),
    clientId: z.string(),
    teamId: z.string(),
    budget: z.number().min(1, "Enter a budget"),
    startDate: z.string().min(1, "Pick a start date"),
    expectedEndDate: z.string().min(1, "Pick an end date"),
    description: z.string().trim().min(3, "Add a short description"),
    clientExpectations: z.string().trim(),
    location: z.string().trim().min(2, "Enter a location"),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .refine((v) => v.expectedEndDate >= v.startDate, {
    path: ["expectedEndDate"],
    message: "End date must be after the start date",
  })
type Values = z.infer<typeof schema>

export function ProjectForm({ project }: { project?: Project }) {
  const router = useRouter()
  const { items: sites } = useSites()
  const { items: clients } = useClients()
  const { items: teams } = useTeams()
  const { items: projects } = useProjects()
  const { add, update } = useProjects()

  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      name: project?.name ?? "",
      workType: project?.workType ?? WorkType.Construction,
      status: project?.status ?? ProjectStatus.NotStarted,
      siteId: project?.siteId ?? "",
      clientId: project?.clientId ?? "",
      teamId: project?.teamId ?? "",
      budget: project?.budget ?? 0,
      startDate: project?.startDate ?? "",
      expectedEndDate: project?.expectedEndDate ?? "",
      description: project?.description ?? "",
      clientExpectations: project?.clientExpectations ?? "",
      location: project?.location ?? "",
      lat: project?.lat ?? 1.3521,
      lng: project?.lng ?? 103.8198,
    },
  })
  const lat = useWatch({ control: form.control, name: "lat" })
  const lng = useWatch({ control: form.control, name: "lng" })

  const submit = form.handleSubmit((v) => {
    const site = sites.find((s) => s.id === v.siteId)
    const team = teams.find((t) => t.id === v.teamId)
    const data = {
      ...v,
      workType: v.workType as WorkType,
      status: v.status as ProjectStatus,
      siteName: site?.name ?? "",
      teamName: team?.name ?? "",
    }
    if (project) {
      update(project.id, data)
      notifySaved(v.name)
      router.push(`/projects/${project.id}`)
    } else {
      const created = add({ ...data, progress: 0, spent: 0, milestones: [], workerIds: [], activityLogs: [] })
      notifyCreated(v.name)
      router.push(`/projects/${created.id}`)
    }
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit() }} noValidate className="flex flex-col gap-4 md:gap-6">
      <Card className="flex flex-col gap-4 p-4 md:p-6">
        <h2 className="text-headline-medium text-text-primary">Details</h2>
        <TextF control={form.control} name="name" label="Project name" isRequired />
        <FormGrid>
          <SelF control={form.control} name="workType" label="Work type" options={toOptions(WORK_TYPES)} />
          <SelF control={form.control} name="status" label="Status" options={toOptions(PROJECT_STATUSES)} />
          <SelF
            control={form.control}
            name="siteId"
            label="Site"
            options={sites.map((s) => ({ value: s.id, label: s.name }))}
          />
          <SelF
            control={form.control}
            name="clientId"
            label="Client"
            options={clients.map((c) => ({ value: c.id, label: c.companyName || c.name }))}
          />
          <SelF control={form.control} name="teamId" label="Team" options={teams.map((t) => ({ value: t.id, label: t.name }))} />
          <NumF control={form.control} name="budget" label="Budget (SGD)" currency />
          <TextF control={form.control} name="startDate" label="Start date" type="date" />
          <TextF control={form.control} name="expectedEndDate" label="Expected end" type="date" />
        </FormGrid>
        <AreaF control={form.control} name="description" label="Description" />
        <AreaF control={form.control} name="clientExpectations" label="Client expectations" rows={2} />
      </Card>
      <Card className="flex flex-col gap-4 p-4 md:p-6">
        <h2 className="text-headline-medium text-text-primary">Location</h2>
        <TextF control={form.control} name="location" label="Address / location" />
        <LocationPicker
          lat={lat}
          lng={lng}
          onChange={(la, ln) => {
            form.setValue("lat", la, { shouldDirty: true })
            form.setValue("lng", ln, { shouldDirty: true })
          }}
        />
        <FormGrid>
          <NumF control={form.control} name="lat" label="Latitude" min={-90} max={90} />
          <NumF control={form.control} name="lng" label="Longitude" min={-180} max={180} />
        </FormGrid>
        <div>
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => {
              const site = sites.find((s) => s.id === form.getValues("siteId"))
              const c = site ? siteCoords(site, projects) : undefined
              if (c) {
                form.setValue("lat", c.lat)
                form.setValue("lng", c.lng)
              }
            }}
          >
            Use the site location
          </Button>
        </div>
      </Card>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit">{project ? "Save changes" : "Create project"}</Button>
      </div>
    </form>
  )
}
