"use client"

import { format, parseISO } from "date-fns"
import type { Matcher } from "react-day-picker"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v3"
import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { WorkType, ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"

const projectCreateSchema = z
  .object({
    name: z.string().trim().min(1, "Project name is required"),
    workType: z.nativeEnum(WorkType),
    status: z.nativeEnum(ProjectStatus),
    siteName: z.string().trim().min(1, "Site name is required"),
    location: z.string().trim(),
    budget: z.number().min(0, "Budget must be 0 or greater"),
    description: z.string().trim(),
    startDate: z.string(),
    expectedEndDate: z.string(),
  })
  .refine(
    ({ startDate, expectedEndDate }) =>
      !startDate || !expectedEndDate || expectedEndDate >= startDate,
    {
      message: "Expected end date must be on or after the start date",
      path: ["expectedEndDate"],
    }
  )

type ProjectCreateFormValues = z.infer<typeof projectCreateSchema>

const defaultValues: ProjectCreateFormValues = {
  name: "",
  workType: WorkType.Construction,
  status: ProjectStatus.NotStarted,
  siteName: "",
  location: "",
  budget: 0,
  description: "",
  startDate: "",
  expectedEndDate: "",
}

function createProjectId() {
  return `PRJ-${String(Date.now()).slice(-3)}`
}

function formatDisplayDate(value: string) {
  if (!value) {
    return "Select date"
  }

  return format(parseISO(value), "PPP")
}

interface DatePickerFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabledDates?: Matcher
}

function DatePickerField({
  id,
  label,
  value,
  onChange,
  error,
  disabledDates,
}: DatePickerFieldProps) {
  const selectedDate = value ? parseISO(value) : undefined

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              className={cn(
                "w-full justify-between px-3 text-left font-normal",
                !value && "text-muted-foreground"
              )}
            />
          }
        >
          <span>{formatDisplayDate(value)}</span>
          <CalendarDays className="size-4 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) =>
              onChange(date ? format(date, "yyyy-MM-dd") : "")
            }
            disabled={disabledDates}
          />
        </PopoverContent>
      </Popover>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

interface ProjectCreateDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onCreate?: (project: Project) => void
}

export function ProjectCreateDialog({
  open,
  onOpenChange,
  onCreate,
}: ProjectCreateDialogProps) {
  const form = useForm<ProjectCreateFormValues>({
    resolver: zodResolver(projectCreateSchema),
    defaultValues,
    mode: "onChange",
  })
  const startDate = useWatch({ control: form.control, name: "startDate" })

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      form.reset(defaultValues)
    }

    onOpenChange?.(nextOpen)
  }

  const handleCreate = (values: ProjectCreateFormValues) => {
    const newProject: Project = {
      id: createProjectId(),
      name: values.name,
      workType: values.workType,
      status: values.status,
      progress: values.status === ProjectStatus.Completed ? 100 : 0,
      siteId: "SITE-NEW",
      siteName: values.siteName,
      clientId: "",
      teamId: "",
      teamName: "",
      budget: values.budget,
      spent: 0,
      startDate: values.startDate,
      expectedEndDate: values.expectedEndDate,
      description: values.description,
      location: values.location,
      lat: 1.3521,
      lng: 103.8198,
      clientExpectations: "",
      workerIds: [],
      milestones: [],
      activityLogs: [],
    }

    onCreate?.(newProject)
    handleDialogOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogTitle>
        <Button onClick={() => handleDialogOpenChange(true)}>
          New Project
        </Button>
      </DialogTitle>
      <DialogContent className="sm:max-w-2xl">
        <form onSubmit={form.handleSubmit(handleCreate)}>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name *</Label>
              <Input
                id="project-name"
                {...form.register("name")}
                placeholder="e.g. Punggol Northshore Structure"
              />
              {form.formState.errors.name ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label>Work Type *</Label>
              <Controller
                control={form.control}
                name="workType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(WorkType).map((workType) => (
                        <SelectItem key={workType} value={workType}>
                          {workType}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(ProjectStatus).map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="site-name">Site Name *</Label>
              <Input
                id="site-name"
                {...form.register("siteName")}
                placeholder="e.g. Punggol Northshore BTO"
              />
              {form.formState.errors.siteName ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.siteName.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                {...form.register("location")}
                placeholder="e.g. Block 123A Northshore Drive, Singapore"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget">Budget (S$)</Label>
              <Input
                id="budget"
                type="number"
                min={0}
                {...form.register("budget", {
                  setValueAs: (value: string) =>
                    value === "" ? 0 : Number(value),
                })}
              />
              {form.formState.errors.budget ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.budget.message}
                </p>
              ) : null}
            </div>
            <Controller
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <DatePickerField
                  id="start-date"
                  label="Start Date"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              control={form.control}
              name="expectedEndDate"
              render={({ field }) => (
                <DatePickerField
                  id="expected-end-date"
                  label="Expected End Date"
                  value={field.value}
                  onChange={field.onChange}
                  error={form.formState.errors.expectedEndDate?.message}
                  disabledDates={
                    startDate ? { before: parseISO(startDate) } : undefined
                  }
                />
              )}
            />
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                {...form.register("description")}
                placeholder="Brief project description..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDialogOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!form.formState.isValid}>
              Create Project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
