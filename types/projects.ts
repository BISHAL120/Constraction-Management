import type { WorkType, ProjectStatus, Priority } from "./index"

export interface Project {
  id: string
  name: string
  workType: WorkType
  status: ProjectStatus
  progress: number
  siteId: string
  siteName: string
  clientId: string
  teamId: string
  teamName: string
  budget: number
  spent: number
  startDate: string
  expectedEndDate: string
  description: string
  milestones: Milestone[]
  workerIds: string[]
  clientExpectations: string
  location: string
  lat: number
  lng: number
  activityLogs: ActivityLog[]
}

export interface Milestone {
  id: string
  name: string
  status: "completed" | "in-progress" | "pending"
  dueDate: string
}

export interface ActivityLog {
  id: string
  title: string
  description: string
  date: string
  type: "progress" | "issue" | "approval" | "change" | "inspection"
  user: string
}

export enum ProjectTaskStatus {
  Issued = "Issued",
  InProgress = "In Progress",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export interface TaskEditEntry {
  version: number
  title: string
  description: string
  editedBy: string
  editedAt: string
}

export interface ProjectTask {
  id: string
  projectId: string
  title: string
  description: string
  status: ProjectTaskStatus
  priority: Priority
  assignedTo: string
  assignedToId: string
  createdDate: string
  dueDate: string
  completedDate?: string
  editHistory?: TaskEditEntry[]
}
