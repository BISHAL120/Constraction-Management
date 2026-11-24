import type { ChipColor } from "@/components/base/badges/chip"
import { Priority, ProjectStatus, SiteStatus, TaskStatus, WorkType } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"

export const siteStatusColor: Record<SiteStatus, ChipColor> = {
  [SiteStatus.Planning]: "blue",
  [SiteStatus.UnderConstruction]: "yellow",
  [SiteStatus.Completed]: "lime",
  [SiteStatus.HandedOver]: "neutral",
  [SiteStatus.OnHold]: "rose",
}

export const projectStatusColor: Record<ProjectStatus, ChipColor> = {
  [ProjectStatus.NotStarted]: "neutral",
  [ProjectStatus.InProgress]: "blue",
  [ProjectStatus.OnHold]: "yellow",
  [ProjectStatus.Completed]: "lime",
  [ProjectStatus.Cancelled]: "rose",
}

export const taskStatusColor: Record<ProjectTaskStatus, ChipColor> = {
  [ProjectTaskStatus.Issued]: "neutral",
  [ProjectTaskStatus.InProgress]: "yellow",
  [ProjectTaskStatus.Completed]: "lime",
  [ProjectTaskStatus.Cancelled]: "rose",
}

export const priorityColor: Record<Priority, ChipColor> = {
  [Priority.Low]: "neutral",
  [Priority.Medium]: "blue",
  [Priority.High]: "orange",
  [Priority.Urgent]: "rose",
}

export const workTypeColor: Record<WorkType, ChipColor> = {
  [WorkType.Construction]: "blue",
  [WorkType.Plumbing]: "cyan",
  [WorkType.Electrical]: "yellow",
  [WorkType.Interior]: "purple",
  [WorkType.Painting]: "orange",
  [WorkType.Landscaping]: "lime",
  [WorkType.Roofing]: "rose",
  [WorkType.HVAC]: "cyan",
}

/** Legacy generic task status enum kept for completeness. */
export const genericTaskColor: Record<TaskStatus, ChipColor> = {
  [TaskStatus.Todo]: "neutral",
  [TaskStatus.InProgress]: "yellow",
  [TaskStatus.InReview]: "blue",
  [TaskStatus.Done]: "lime",
}

export const SITE_STATUSES = Object.values(SiteStatus)
export const PROJECT_STATUSES = Object.values(ProjectStatus)
export const TASK_STATUSES = Object.values(ProjectTaskStatus)
export const PRIORITIES = Object.values(Priority)
export const WORK_TYPES = Object.values(WorkType)

/** Allowed project status transitions (the workflow). */
export const PROJECT_TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  [ProjectStatus.NotStarted]: [ProjectStatus.InProgress, ProjectStatus.Cancelled],
  [ProjectStatus.InProgress]: [ProjectStatus.OnHold, ProjectStatus.Completed, ProjectStatus.Cancelled],
  [ProjectStatus.OnHold]: [ProjectStatus.InProgress, ProjectStatus.Cancelled],
  [ProjectStatus.Completed]: [ProjectStatus.InProgress],
  [ProjectStatus.Cancelled]: [ProjectStatus.NotStarted],
}
